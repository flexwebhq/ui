import { KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Divider } from "../../atoms/Divider/Divider";
import { Icon } from "../../atoms/Icon/Icon";
import { Input } from "../../atoms/Input/Input";
import { Text } from "../../atoms/Text/Text";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Alert } from "../../molecules/Alert/Alert";
import { FormField } from "../../molecules/FormField/FormField";
import { PasswordInput } from "../../molecules/PasswordInput/PasswordInput";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy } from "@/docs/locale";
import type { Brand, LoginRequest } from "@/fixtures";

/** `invalid`: wrong email, username or password (never which one). `forbidden`: the account has no access here. */
export type LoginStatus = "idle" | "submitting" | "invalid" | "rate-limited" | "forbidden";

export type LoginProps = {
  brand: Brand;
  status?: LoginStatus;
  /** Minutes until another attempt, for `rate-limited`. */
  retryInMinutes?: number;
  defaultIdentifier?: string;
  defaultPassword?: string;
  onSubmit?: (request: LoginRequest) => void;
  onPasskey?: () => void;
};

/** F1 Login: email or username and password, a passkey, and the Google linking hint. */
export function Login({ brand, status = "idle", retryInMinutes = 15, defaultIdentifier = "", defaultPassword = "", onSubmit, onPasskey }: LoginProps) {
  const copy = useCopy({
    es: {
      title: "Entrar",
      description: `Usá tu cuenta de ${brand.name}.`,
      identifier: "Email o usuario",
      password: "Contraseña",
      show: "Mostrar contraseña",
      hide: "Ocultar contraseña",
      forgot: "¿Olvidaste tu contraseña?",
      submit: "Entrar",
      submitting: "Entrando…",
      or: "o",
      passkey: "Entrar con una passkey",
      google: "¿Usás Google? Entrá una vez con tu email y vinculalo desde tu cuenta.",
      invalid: ["No pudimos entrar", "El email, el usuario o la contraseña no son correctos."] as [string, string],
      limited: ["Demasiados intentos", `Por seguridad, probá de nuevo en ${retryInMinutes} minutos o recuperá tu contraseña.`] as [string, string],
      forbidden: ["Tu cuenta no tiene acceso a este sitio", "Pedile acceso a quien administra el sitio."] as [string, string],
    },
    en: {
      title: "Sign in",
      description: `Use your ${brand.name} account.`,
      identifier: "Email or username",
      password: "Password",
      show: "Show password",
      hide: "Hide password",
      forgot: "Forgot your password?",
      submit: "Sign in",
      submitting: "Signing in…",
      or: "or",
      passkey: "Sign in with a passkey",
      google: "Use Google? Sign in once with your email and link it from your account.",
      invalid: ["We couldn't sign you in", "The email, username or password is not correct."] as [string, string],
      limited: ["Too many attempts", `For your security, try again in ${retryInMinutes} minutes or recover your password.`] as [string, string],
      forbidden: ["Your account has no access to this site", "Ask the site admin for access."] as [string, string],
    },
  });
  const [identifier, setIdentifier] = useState(defaultIdentifier);
  const [password, setPassword] = useState(defaultPassword);
  const busy = status === "submitting";
  const blocked = status === "rate-limited";
  const alert = status === "invalid" ? copy.invalid : status === "rate-limited" ? copy.limited : status === "forbidden" ? copy.forbidden : null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ identifier, password });
  };
  return (
    <AuthScreen brand={brand} title={copy.title} description={copy.description}>
      {alert && (
        <Alert tone="bad" title={alert[0]}>
          <p>{alert[1]}</p>
        </Alert>
      )}
      <form className="grid gap-4" onSubmit={submit} aria-busy={busy || undefined} noValidate>
        <FormField label={copy.identifier}>
          {(field) => <Input {...field} autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} disabled={busy} />}
        </FormField>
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
        <TextLink href="#" className="justify-self-start text-sm">
          {copy.forgot}
        </TextLink>
        <Button type="submit" variant="primary" size="lg" disabled={busy || blocked}>
          {busy ? copy.submitting : copy.submit}
        </Button>
      </form>
      <Divider label={copy.or} />
      <Button size="lg" onClick={onPasskey} disabled={busy || blocked}>
        <Icon icon={KeyRound} />
        {copy.passkey}
      </Button>
      <Text size="sm" tone="muted">
        {copy.google}
      </Text>
    </AuthScreen>
  );
}
