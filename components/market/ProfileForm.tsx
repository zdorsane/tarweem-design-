"use client";

import { useActionState } from "react";
import { updateProfile } from "@/lib/actions/profile";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { FormState, Profile, ProfilePrivate } from "@/lib/market/types";
import { Field, FormMessage, inputClass, SubmitButton } from "./forms";

export function ProfileForm({ locale, d, profile, priv }: { locale: Locale; d: Dictionary; profile: Profile; priv: ProfilePrivate | null }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfile.bind(null, locale), {});
  const t = d.profile;
  return (
    <form action={action} className="space-y-8">
      <section className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-mist-200 sm:p-8">
        <Field label={t.fullName} htmlFor="full_name">
          <input id="full_name" name="full_name" required minLength={2} maxLength={120} defaultValue={profile.full_name} className={inputClass} />
        </Field>
        {profile.role !== "client" && (
          <Field label={t.headline} htmlFor="headline">
            <input id="headline" name="headline" maxLength={160} placeholder={t.headlinePlaceholder} defaultValue={profile.headline ?? ""} className={inputClass} />
          </Field>
        )}
        <Field label={t.bio} htmlFor="bio">
          <textarea id="bio" name="bio" rows={5} maxLength={2000} placeholder={t.bioPlaceholder} defaultValue={profile.bio ?? ""} className={inputClass} />
        </Field>
        <Field label={t.language} htmlFor="locale">
          <select id="locale" name="locale" defaultValue={profile.locale} className={inputClass}>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
          </select>
        </Field>
      </section>

      <section className="space-y-5 rounded-3xl bg-white p-6 ring-1 ring-mist-200 sm:p-8">
        <div>
          <h2 className="font-display text-lg font-bold text-ink-900">{t.privateSection}</h2>
          <p className="mt-1 text-sm text-mist-600">{t.privateHint}</p>
        </div>
        <Field label={t.phone} htmlFor="phone">
          <input id="phone" name="phone" type="tel" dir="ltr" maxLength={30} autoComplete="tel" defaultValue={priv?.phone ?? ""} className={inputClass} />
        </Field>
        {profile.role === "designer" && (
          <Field label={t.payout} htmlFor="payout_details" hint={t.payoutHint}>
            <textarea id="payout_details" name="payout_details" rows={2} dir="ltr" maxLength={500} defaultValue={priv?.payout_details ?? ""} className={inputClass} />
          </Field>
        )}
      </section>

      <FormMessage error={state.error} success={state.ok ? d.common.saved : undefined} />
      <SubmitButton pendingLabel={d.common.saving}>{d.common.save}</SubmitButton>
    </form>
  );
}
