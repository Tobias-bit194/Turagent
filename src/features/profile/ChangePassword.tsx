"use client";

import { useState } from "react";
import { api } from "@/services/api/backend";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function ChangePassword() {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  return <div className="cp-inset rounded-xl border border-[var(--line)] p-3">
    <button type="button" className="cp-action" onClick={() => setOpen((value) => !value)} aria-expanded={open}>{txt(lang, "Parolni o‘zgartirish", "Сменить пароль", "Change password")}</button>
    {open && <form className="mt-3 grid gap-2" onSubmit={async (event) => {
      event.preventDefault();
      if (busy) return;
      const form = event.currentTarget;
      const values = new FormData(form);
      setBusy(true);
      try {
        await api("auth/password", "POST", { currentPassword: values.get("current"), password: values.get("new") });
        form.reset();
        setResult(txt(lang, "Parol yangilandi.", "Пароль обновлён.", "Password updated."));
      } catch { setResult(txt(lang, "Parolni yangilab bo‘lmadi.", "Не удалось сменить пароль.", "Could not change the password.")); }
      finally { setBusy(false); }
    }}>
      <label>{txt(lang, "Joriy parol", "Текущий пароль", "Current password")}<input className="cp-input block w-full rounded border border-[var(--line)] p-2" name="current" type="password" autoComplete="current-password" required /></label>
      <label>{txt(lang, "Yangi parol", "Новый пароль", "New password")}<input className="cp-input block w-full rounded border border-[var(--line)] p-2" name="new" type="password" autoComplete="new-password" minLength={8} maxLength={128} required /></label>
      <button className="gold-button rounded px-4 py-2" type="submit" disabled={busy}>{txt(lang, "Saqlash", "Сохранить", "Save")}</button>
    </form>}
    {result && <p role="status" className="mt-2">{result}</p>}
  </div>;
}
