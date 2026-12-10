"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/services/api/backend";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { AuthPasswordField } from "./AuthField";

export default function ResetPassword({ token }: { token: string }) {
  const lang = useLang();
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  return <>
    <h1>{txt(lang, "Parolni tiklash", "Восстановление пароля", "Reset password")}</h1>
    <form className="auth-fields" onSubmit={async (event) => {
      event.preventDefault();
      if (state === "busy" || state === "done") return;
      setState("busy");
      try { await api("auth/reset-password", "POST", { token, password }); setState("done"); }
      catch { setState("error"); }
    }}>
      <AuthPasswordField id="reset-password" label={txt(lang, "Yangi parol", "Новый пароль", "New password")}
        placeholder={txt(lang, "Kamida 8 belgi", "Минимум 8 символов", "At least 8 characters")}
        value={password} onChange={setPassword} />
      <button type="submit" className="gold-button auth-submit" disabled={!token || password.length < 8 || state === "busy" || state === "done"}>
        {txt(lang, "Saqlash", "Сохранить", "Save")}
      </button>
      {state === "error" && <p role="alert">{txt(lang, "Havola ishlamadi yoki muddati tugagan.", "Ссылка недействительна или истекла.", "The link is invalid or expired.")}</p>}
      {state === "done" && <p role="status">{txt(lang, "Parol yangilandi.", "Пароль обновлён.", "Password updated.")}</p>}
    </form>
    <Link href="/login" className="auth-text-link">{txt(lang, "Kirish", "Войти", "Sign in")}</Link>
  </>;
}
