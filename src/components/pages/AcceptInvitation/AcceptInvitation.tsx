import { MailX } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Text } from "../../atoms/Text/Text";
import { Alert } from "../../molecules/Alert/Alert";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { FormField } from "../../molecules/FormField/FormField";
import { PasswordInput } from "../../molecules/PasswordInput/PasswordInput";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import type { Brand, Invitation } from "@/fixtures";

/** `expired`: the invitation is invalid, used or expired (no permission). `error`: the account could not be created. */
export type AcceptInvitationStatus = "loading" | "ready" | "submitting" | "error" | "expired";

export type AcceptInvitationProps = {
  brand: Brand;
  status?: AcceptInvitationStatus;
  invitation?: Invitation | null;
  /** Prefills both password fields (stories only). */
  defaultPassword?: string;
  onSubmit?: (password: string) => void;
  onSignIn?: () => void;
};

const MIN_LENGTH = 12;

/** F1 Accept invitation: the first sign-in of an invited person, who sets a password. */
export function AcceptInvitation({ brand, status = "ready", invitation = null, defaultPassword = "", onSubmit, onSignIn }: AcceptInvitationProps) {
  const locale = useLocale();
  const copy = useCopy({
    es: {
      title: "Aceptá la invitación",
      invited: (by: string, site: string, role: string) => `${by} te invitó a ${site} como ${role}.`,
      as: "Vas a entrar como",
      password: "Nueva contraseña",
      hint: `Al menos ${MIN_LENGTH} caracteres.`,
      confirm: "Repetí la contraseña",
      show: "Mostrar contraseña",
      hide: "Ocultar contraseña",
      short: `Usá al menos ${MIN_LENGTH} caracteres.`,
      mismatch: "Las contraseñas no coinciden.",
      submit: "Crear mi cuenta",
      submitting: "Creando tu cuenta…",
      loading: "Revisando la invitación",
      error: ["No pudimos crear tu cuenta", "Intentá de nuevo en unos minutos."] as [string, string],
      expiredTitle: "La invitación no es válida",
      expiredText: "Puede que haya vencido o que ya se haya usado. Pedile una nueva a quien te invitó.",
      signIn: "Ir a entrar",
    },
    en: {
      title: "Accept the invitation",
      invited: (by: string, site: string, role: string) => `${by} invited you to ${site} as ${role}.`,
      as: "You'll sign in as",
      password: "New password",
      hint: `At least ${MIN_LENGTH} characters.`,
      confirm: "Repeat the password",
      show: "Show password",
      hide: "Hide password",
      short: `Use at least ${MIN_LENGTH} characters.`,
      mismatch: "The passwords don't match.",
      submit: "Create my account",
      submitting: "Creating your account…",
      loading: "Checking the invitation",
      error: ["We couldn't create your account", "Try again in a few minutes."] as [string, string],
      expiredTitle: "The invitation is not valid",
      expiredText: "It may have expired or been used already. Ask whoever invited you for a new one.",
      signIn: "Go to sign in",
    },
  });
  const [password, setPassword] = useState(defaultPassword);
  const [repeat, setRepeat] = useState(defaultPassword);
  const [checked, setChecked] = useState(false);
  const tooShort = password.length < MIN_LENGTH;
  const mismatch = password !== repeat;

  if (status === "expired" || (status !== "loading" && !invitation)) {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <EmptyState icon={MailX} title={copy.expiredTitle} description={copy.expiredText} action={<Button onClick={onSignIn}>{copy.signIn}</Button>} />
      </AuthScreen>
    );
  }
  if (status === "loading" || !invitation) {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <Skeleton label={copy.loading} lines={4} />
      </AuthScreen>
    );
  }
  const busy = status === "submitting";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (!tooShort && !mismatch) onSubmit?.(password);
  };
  return (
    <AuthScreen brand={brand} title={copy.title} description={copy.invited(invitation.invitedBy, invitation.siteName, ROLE_NAMES[invitation.role][locale])}>
      {status === "error" && (
        <Alert tone="bad" title={copy.error[0]}>
          <p>{copy.error[1]}</p>
        </Alert>
      )}
      <div className="grid gap-0.5 rounded-md bg-inset p-3">
        <Text size="sm" tone="muted">
          {copy.as}
        </Text>
        <Text weight="medium">{invitation.email}</Text>
      </div>
      <form className="grid gap-4" onSubmit={submit} aria-busy={busy || undefined} noValidate>
        <FormField label={copy.password} hint={copy.hint} error={checked && tooShort ? copy.short : undefined}>
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={busy}
              showLabel={copy.show}
              hideLabel={copy.hide}
            />
          )}
        </FormField>
        <FormField label={copy.confirm} error={checked && !tooShort && mismatch ? copy.mismatch : undefined}>
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="new-password"
              value={repeat}
              onChange={(event) => setRepeat(event.target.value)}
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
    </AuthScreen>
  );
}
