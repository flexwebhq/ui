import { Clock } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Input } from "../../atoms/Input/Input";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Alert } from "../../molecules/Alert/Alert";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { FormField } from "../../molecules/FormField/FormField";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy } from "@/docs/locale";
import type { Brand, RecoverRequest } from "@/fixtures";

/** `sent`: the same confirmation whether or not the account exists. `expired`: a reset link that no longer works. */
export type RecoverPasswordStatus = "idle" | "submitting" | "sent" | "rate-limited" | "expired";

export type RecoverPasswordProps = {
  brand: Brand;
  status?: RecoverPasswordStatus;
  defaultIdentifier?: string;
  onSubmit?: (request: RecoverRequest) => void;
  onRestart?: () => void;
};

/** F1 Recover password. The confirmation never reveals whether an account exists: an email is sent instead. */
export function RecoverPassword({ brand, status = "idle", defaultIdentifier = "", onSubmit, onRestart }: RecoverPasswordProps) {
  const copy = useCopy({
    es: {
      title: "Recuperá tu contraseña",
      description: "Te enviamos un email con los pasos para crear una nueva.",
      identifier: "Email o usuario",
      submit: "Enviar instrucciones",
      submitting: "Enviando…",
      back: "Volver a entrar",
      sent: ["Revisá tu correo", "Si hay una cuenta con esos datos, te enviamos un email con los pasos. Puede tardar unos minutos; mirá también en spam."] as [string, string],
      limited: ["Demasiados pedidos", "Esperá unos minutos antes de pedir otro email."] as [string, string],
      expiredTitle: "El enlace venció",
      expiredText: "Los enlaces para crear una contraseña duran una hora y sirven una sola vez.",
      newLink: "Pedir un enlace nuevo",
    },
    en: {
      title: "Recover your password",
      description: "We'll email you the steps to create a new one.",
      identifier: "Email or username",
      submit: "Send instructions",
      submitting: "Sending…",
      back: "Back to sign in",
      sent: ["Check your email", "If there is an account with those details, we sent you an email with the steps. It may take a few minutes; check spam too."] as [string, string],
      limited: ["Too many requests", "Wait a few minutes before asking for another email."] as [string, string],
      expiredTitle: "The link expired",
      expiredText: "Links to create a password last one hour and work only once.",
      newLink: "Ask for a new link",
    },
  });
  const [identifier, setIdentifier] = useState(defaultIdentifier);
  const back = (
    <TextLink href="#" className="justify-self-center text-sm">
      {copy.back}
    </TextLink>
  );
  if (status === "expired") {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <EmptyState
          icon={Clock}
          title={copy.expiredTitle}
          description={copy.expiredText}
          action={
            <Button variant="primary" onClick={onRestart}>
              {copy.newLink}
            </Button>
          }
        />
      </AuthScreen>
    );
  }
  if (status === "sent") {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <Alert tone="ok" title={copy.sent[0]}>
          <p>{copy.sent[1]}</p>
        </Alert>
        {back}
      </AuthScreen>
    );
  }
  const busy = status === "submitting";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ identifier });
  };
  return (
    <AuthScreen brand={brand} title={copy.title} description={copy.description}>
      {status === "rate-limited" && (
        <Alert tone="bad" title={copy.limited[0]}>
          <p>{copy.limited[1]}</p>
        </Alert>
      )}
      <form className="grid gap-4" onSubmit={submit} aria-busy={busy || undefined} noValidate>
        <FormField label={copy.identifier}>
          {(field) => <Input {...field} autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} disabled={busy} />}
        </FormField>
        <Button type="submit" variant="primary" size="lg" disabled={busy || status === "rate-limited"}>
          {busy ? copy.submitting : copy.submit}
        </Button>
      </form>
      {back}
    </AuthScreen>
  );
}
