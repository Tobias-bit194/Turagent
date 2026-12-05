"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff, LockKeyhole, Mail, type LucideIcon } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { authErrorText, type AuthError } from "./authValidation";

type FieldProps = {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  error?: AuthError;
  type?: "email" | "text" | "password";
  autoComplete?: string;
  children?: ReactNode;
};

export function AuthField({ id, label, icon: Icon, value, onChange, placeholder, error, type = "text", autoComplete, children }: FieldProps) {
  const lang = useLang();
  const errorId = id + "-error";

  return (
    <div>
      <label className="auth-field-label" htmlFor={id}>{label}</label>
      <div className="auth-field-control" data-has-action={Boolean(children)}>
        <Icon className="auth-field-icon" size={17} aria-hidden="true" />
        <input
          id={id}
          type={type}
          inputMode={type === "email" ? "email" : undefined}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="auth-input"
        />
        {children}
      </div>
      {error && <p className="auth-field-error" id={errorId}>{authErrorText(lang, error)}</p>}
    </div>
  );
}

type EmailFieldProps = Pick<FieldProps, "id" | "value" | "onChange" | "error">;

export function AuthEmailField(props: EmailFieldProps) {
  const lang = useLang();
  return (
    <AuthField
      {...props}
      label={txt(lang, "Email", "Электронная почта", "Email")}
      placeholder={txt(lang, "email@namuna.uz", "name@example.com", "name@example.com")}
      icon={Mail}
      type="email"
    />
  );
}

type PasswordFieldProps = Omit<FieldProps, "icon" | "type" | "children"> & { confirmation?: boolean };

export function AuthPasswordField({ confirmation = false, ...props }: PasswordFieldProps) {
  const lang = useLang();
  const [shown, setShown] = useState(false);
  const label = confirmation
    ? shown
      ? txt(lang, "Tasdiqlash parolini yashirish", "Скрыть подтверждение пароля", "Hide password confirmation")
      : txt(lang, "Tasdiqlash parolini ko‘rsatish", "Показать подтверждение пароля", "Show password confirmation")
    : shown
      ? txt(lang, "Parolni yashirish", "Скрыть пароль", "Hide password")
      : txt(lang, "Parolni ko‘rsatish", "Показать пароль", "Show password");

  return (
    <AuthField {...props} icon={LockKeyhole} type={shown ? "text" : "password"}>
      <button type="button" aria-label={label} aria-pressed={shown} onClick={() => setShown(!shown)} className="auth-password-toggle">
        {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </AuthField>
  );
}
