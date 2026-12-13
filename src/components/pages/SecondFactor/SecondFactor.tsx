import { Clock, KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "../../atoms/Button/Button";
import { Divider } from "../../atoms/Divider/Divider";
import { Icon } from "../../atoms/Icon/Icon";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { Alert } from "../../molecules/Alert/Alert";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { FormField } from "../../molecules/FormField/FormField";
import { OtpInput } from "../../molecules/OtpInput/OtpInput";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy } from "@/docs/locale";
import type { Brand, SecondFactorMethod } from "@/fixtures";

/** `expired`: the challenge is no longer valid (no permission); the user signs in again. */
export type SecondFactorStatus = "idle" | "submitting" | "invalid" | "rate-limited" | "expired";

export type SecondFactorProps = {
  brand: Brand;
  status?: SecondFactorStatus;
  /** Where the code comes from: the authenticator app (preferred) or an SMS (fallback). */
  method?: Extract<SecondFactorMethod, "authenticator" | "sms">;
  /** Methods the account has; passkey and SMS show only when listed. */
  methods?: SecondFactorMethod[];
  phoneHint?: string | null;
  defaultCode?: string;
  onSubmit?: (code: string) => void;
  onPasskey?: () => void;
  onUseSms?: () => void;
  onRestart?: () => void;
};

/** F1 Second factor: a code from the authenticator app, a passkey, or an SMS as the fallback. */
export function SecondFactor({
  brand,
  status = "idle",
  method = "authenticator",
  methods = ["authenticator", "passkey", "sms"],
  phoneHint = null,
  defaultCode = "",
  onSubmit,
  onPasskey,
  onUseSms,
  onRestart,
}: SecondFactorProps) {
  const copy = useCopy({
    es: {
      title: "Verificá que sos vos",
      authenticator: "Ingresá el código de tu app de autenticación.",
      sms: `Te enviamos un código por SMS al ${phoneHint ?? "teléfono de tu cuenta"}.`,
      code: "Código de 6 dígitos",
      submit: "Verificar",
      submitting: "Verificando…",
      or: "o",
      passkey: "Usar una passkey",
      useSms: "¿No tenés tu app? Recibir el código por SMS",
      invalid: ["El código no es correcto", "Revisá que sea el último que muestra tu app."] as [string, string],
      limited: ["Demasiados intentos", "Esperá unos minutos antes de probar otro código."] as [string, string],
      expiredTitle: "La verificación venció",
      expiredText: "Por seguridad, volvé a entrar con tu contraseña.",
      restart: "Volver a entrar",
    },
    en: {
      title: "Verify it's you",
      authenticator: "Enter the code from your authenticator app.",
      sms: `We sent a code by SMS to ${phoneHint ?? "your account's phone"}.`,
      code: "6-digit code",
      submit: "Verify",
      submitting: "Verifying…",
      or: "or",
      passkey: "Use a passkey",
      useSms: "Don't have your app? Get the code by SMS",
      invalid: ["The code is not correct", "Check that it is the latest one your app shows."] as [string, string],
      limited: ["Too many attempts", "Wait a few minutes before trying another code."] as [string, string],
      expiredTitle: "The verification expired",
      expiredText: "For your security, sign in again with your password.",
      restart: "Sign in again",
    },
  });
  const [code, setCode] = useState(defaultCode);
  const busy = status === "submitting";
  const blocked = status === "rate-limited";
  if (status === "expired") {
    return (
      <AuthScreen brand={brand} title={copy.title}>
        <EmptyState
          icon={Clock}
          title={copy.expiredTitle}
          description={copy.expiredText}
          action={
            <Button variant="primary" onClick={onRestart}>
              {copy.restart}
            </Button>
          }
        />
      </AuthScreen>
    );
  }
  const alert = status === "invalid" ? copy.invalid : blocked ? copy.limited : null;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.(code);
  };
  return (
    <AuthScreen brand={brand} title={copy.title} description={method === "sms" ? copy.sms : copy.authenticator}>
      {alert && (
        <Alert tone="bad" title={alert[0]}>
          <p>{alert[1]}</p>
        </Alert>
      )}
      <form className="grid gap-4" onSubmit={submit} aria-busy={busy || undefined} noValidate>
        <FormField label={copy.code} error={status === "invalid" ? copy.invalid[0] : undefined}>
          {(field) => <OtpInput {...field} defaultValue={defaultCode} onValueChange={setCode} disabled={busy || blocked} />}
        </FormField>
        <Button type="submit" variant="primary" size="lg" disabled={busy || blocked}>
          {busy ? copy.submitting : copy.submit}
        </Button>
      </form>
      {methods.includes("passkey") && (
        <>
          <Divider label={copy.or} />
          <Button size="lg" onClick={onPasskey} disabled={busy}>
            <Icon icon={KeyRound} />
            {copy.passkey}
          </Button>
        </>
      )}
      {method !== "sms" && methods.includes("sms") && (
        <TextLink asChild className="justify-self-center text-sm">
          <button type="button" onClick={onUseSms} disabled={busy}>
            {copy.useSms}
          </button>
        </TextLink>
      )}
    </AuthScreen>
  );
}
