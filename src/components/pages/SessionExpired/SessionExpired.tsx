import { ShieldOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Text } from "../../atoms/Text/Text";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Alert } from "../../molecules/Alert/Alert";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { FormField } from "../../molecules/FormField/FormField";
import { PasswordInput } from "../../molecules/PasswordInput/PasswordInput";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy } from "@/docs/locale";
import type { Brand, User } from "@/fixtures";

/** `forbidden`: the account no longer has access to this site (no permission). */
export type SessionExpiredStatus = "idle" | "submitting" | "invalid" | "forbidden";

export type SessionExpiredProps = {
  brand: Brand;
  status?: SessionExpiredStatus;
  /** The user of the expired session; `null` when the browser does not remember one. */
  user?: User | null;
  defaultPassword?: string;
  onSubmit?: (password: string) => void;
  onOtherAccount?: () => void;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

/** F1 Session expired: the same user confirms the password to continue where they were. */
export function SessionExpired({ brand, status = "idle", user = null, defaultPassword = "", onSubmit, onOtherAccount }: SessionExpiredProps) {
  const copy = useCopy({
    es: {
      title: "Tu sesión venció",
      description: "Por seguridad, ingresá tu contraseña para seguir donde estabas.",
      anonymous: "Por seguridad, volvé a entrar.",
      password: "Contraseña",
      show: "Mostrar contraseña",
      hide: "Ocultar contraseña",
      submit: "Seguir",
      submitting: "Entrando…",
      again: "Entrar de nuevo",
      other: "Entrar con otra cuenta",
      invalid: ["La contraseña no es correcta", "Revisala o recuperá tu contraseña."] as [string, string],
      forbiddenTitle: "Ya no tenés acceso a este sitio",
      forbiddenText: "Pedile acceso a quien administra el sitio.",
    },
    en: {
      title: "Your session expired",
      description: "For your security, enter your password to continue where you were.",
      anonymous: "For your security, sign in again.",
      password: "Password",
      show: "Show password",
      hide: "Hide password",
      submit: "Continue",
      submitting: "Signing in…",
      again: "Sign in again",
      other: "Sign in with another account",
      invalid: ["The password is not correct", "Check it or recover your password."] as [string, string],
      forbiddenTitle: "You no longer have access to this site",
      forbiddenText: "Ask the site admin for access.",
    },
  });
  const [password, setPassword] = useState(defaultPassword);
  if (status === "forbidden") {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <EmptyState icon={ShieldOff} title={copy.forbiddenTitle} description={copy.forbiddenText} action={<Button onClick={onOtherAccount}>{copy.other}</Button>} />
      </AuthScreen>
    );
  }
  if (!user) {
    return (
      <AuthScreen brand={brand} title={copy.title} description={copy.anonymous}>
        <Button variant="primary" size="lg" onClick={onOtherAccount}>
          {copy.again}
        </Button>
      </AuthScreen>
    );
  }
  const busy = status === "submitting";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.(password);
  };
  return (
    <AuthScreen brand={brand} title={copy.title} description={copy.description}>
      {status === "invalid" && (
        <Alert tone="bad" title={copy.invalid[0]}>
          <p>{copy.invalid[1]}</p>
        </Alert>
      )}
      <div className="flex items-center gap-3 rounded-md bg-inset p-3">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-sm font-medium text-ink-2">
          {initialsOf(user.name)}
        </span>
        <div className="grid min-w-0">
          <Text weight="medium" className="truncate">
            {user.name}
          </Text>
          <Text size="sm" tone="muted" className="truncate">
            {user.email}
          </Text>
        </div>
      </div>
      <form className="grid gap-4" onSubmit={submit} aria-busy={busy || undefined} noValidate>
        {/* The browser's password manager pairs the password with this (hidden) username. */}
        <input type="text" name="username" autoComplete="username" value={user.email} readOnly hidden />
        <FormField label={copy.password}>
          {(field) => (
            <PasswordInput
              {...field}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
              showLabel={copy.show}
              hideLabel={copy.hide}
            />
          )}
        </FormField>
        <Button type="submit" variant="primary" size="lg" disabled={busy}>
          {busy ? copy.submitting : copy.submit}
        </Button>
      </form>
      <TextLink asChild className="justify-self-center text-sm">
        <button type="button" onClick={onOtherAccount} disabled={busy}>
          {copy.other}
        </button>
      </TextLink>
    </AuthScreen>
  );
}
