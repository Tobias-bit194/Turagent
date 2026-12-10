"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, UserRound } from "lucide-react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { AuthEmailField, AuthField, AuthPasswordField } from "./AuthField";
import { validateEmail, type AuthError } from "./authValidation";

const initialValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

type FormValues = typeof initialValues;
type FormErrors = Partial<Record<keyof FormValues, AuthError>>;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.firstName.trim()) errors.firstName = "firstNameRequired";
  if (!values.lastName.trim()) errors.lastName = "lastNameRequired";

  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (!values.password) errors.password = "passwordRequired";
  else if (values.password.length < 8) errors.password = "passwordShort";

  if (!values.confirmPassword) errors.confirmPassword = "confirmationRequired";
  else if (values.confirmPassword !== values.password) errors.confirmPassword = "passwordsDiffer";
  return errors;
}

export default function RegisterPageContent() {
  const router = useRouter();
  const { register } = useDemoAuth();
  const lang = useLang();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "password" ? { confirmPassword: undefined } : {}),
    }));
  }

  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    setFailure(false);
    try {
      await register({ firstName: values.firstName, lastName: values.lastName, email: values.email.trim(), password: values.password });
      router.push("/profile");
    } catch { setFailure(true); } finally { setBusy(false); }
  }

  return (
    <>
      <h1 tabIndex={-1}>{txt(lang, "Ro‘yxatdan o‘tish", "Регистрация", "Register")}</h1>
      <form noValidate autoComplete="off" onSubmit={handleSubmit} className="auth-fields">
        <div className="auth-name-fields">
          <AuthField
            id="register-first-name"
            label={txt(lang, "Ism", "Имя", "First name")}
            placeholder={txt(lang, "Ismingiz", "Ваше имя", "Your first name")}
            icon={UserRound}
            value={values.firstName}
            onChange={(value) => updateField("firstName", value)}
            error={errors.firstName}
          />
          <AuthField
            id="register-last-name"
            label={txt(lang, "Familiya", "Фамилия", "Last name")}
            placeholder={txt(lang, "Familiyangiz", "Ваша фамилия", "Your last name")}
            icon={UserRound}
            value={values.lastName}
            onChange={(value) => updateField("lastName", value)}
            error={errors.lastName}
          />
        </div>
        <AuthEmailField
          id="register-email"
          value={values.email}
          onChange={(value) => updateField("email", value)}
          error={errors.email}
        />
        <AuthPasswordField
          id="register-password"
          label={txt(lang, "Parol", "Пароль", "Password")}
          placeholder={txt(lang, "Kamida 8 ta belgi", "Не меньше 8 символов", "At least 8 characters")}
          value={values.password}
          onChange={(value) => updateField("password", value)}
          error={errors.password}
          autoComplete="new-password"
        />
        <AuthPasswordField
          id="register-confirm-password"
          label={txt(lang, "Parolni tasdiqlash", "Подтверждение пароля", "Confirm password")}
          placeholder={txt(lang, "Parolni qayta kiriting", "Повторите пароль", "Enter the password again")}
          value={values.confirmPassword}
          onChange={(value) => updateField("confirmPassword", value)}
          error={errors.confirmPassword}
          autoComplete="new-password"
          confirmation
        />
        {failure && <p role="alert" className="auth-message">{txt(lang, "Hisob yaratib bo‘lmadi. Email band bo‘lishi mumkin.", "Не удалось зарегистрироваться. Возможно, email уже занят.", "Registration failed. The email may already be in use.")}</p>}
        <button type="submit" disabled={busy} className="gold-button auth-submit">
          {txt(lang, "Ro‘yxatdan o‘tish", "Зарегистрироваться", "Register")} <ArrowRight size={18} aria-hidden="true" />
        </button>
      </form>
      <p className="auth-form-switch">
        {txt(lang, "Akkauntingiz bormi?", "Уже есть аккаунт?", "Already have an account?")}{" "}
        <Link href="/login" className="auth-text-link">{txt(lang, "Kirish", "Войти", "Sign in")}</Link>
      </p>
    </>
  );
}
