import { Clock, SearchX } from "lucide-react";
import { Button } from "../../atoms/Button/Button";
import { Alert } from "../../molecules/Alert/Alert";
import { AccountOption } from "../../molecules/AccountOption/AccountOption";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";
import { AuthScreen } from "../auth/AuthScreen";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES } from "@/docs/role";
import type { Brand, PhoneAccount } from "@/fixtures";

/** `expired`: the phone verification is no longer valid (no permission). `selecting`: one account was chosen. */
export type AccountSelectorStatus = "loading" | "ready" | "selecting" | "error" | "expired";

export type AccountSelectorProps = {
  brand: Brand;
  status?: AccountSelectorStatus;
  accounts?: PhoneAccount[];
  phoneHint?: string;
  onSelect?: (accountId: string) => void;
  onRetry?: () => void;
  onRestart?: () => void;
};

/** F1 Account selector: after verifying a phone number that several accounts share (a phone is never unique). */
export function AccountSelector({ brand, status = "ready", accounts = [], phoneHint = "", onSelect, onRetry, onRestart }: AccountSelectorProps) {
  const locale = useLocale();
  const copy = useCopy({
    es: {
      title: "Elegí una cuenta",
      description: `Estas cuentas usan el número ${phoneHint}. ¿Con cuál querés entrar?`,
      loading: "Cargando las cuentas",
      emptyTitle: "No hay cuentas con este número",
      emptyText: "Entrá con tu email o tu usuario.",
      withEmail: "Entrar con email",
      error: ["No pudimos cargar las cuentas", "Revisá la conexión e intentá de nuevo."] as [string, string],
      retry: "Reintentar",
      expiredTitle: "La verificación venció",
      expiredText: "Pedí un código nuevo para ver tus cuentas.",
      restart: "Volver a entrar",
    },
    en: {
      title: "Choose an account",
      description: `These accounts use the number ${phoneHint}. Which one do you want to sign in with?`,
      loading: "Loading the accounts",
      emptyTitle: "No accounts with this number",
      emptyText: "Sign in with your email or username.",
      withEmail: "Sign in with email",
      error: ["We couldn't load the accounts", "Check the connection and try again."] as [string, string],
      retry: "Retry",
      expiredTitle: "The verification expired",
      expiredText: "Ask for a new code to see your accounts.",
      restart: "Sign in again",
    },
  });
  const restart = (
    <Button variant="primary" onClick={onRestart}>
      {status === "expired" ? copy.restart : copy.withEmail}
    </Button>
  );
  return (
    <AuthScreen brand={brand} title={copy.title} description={status === "ready" || status === "selecting" ? copy.description : undefined}>
      {status === "loading" && <Skeleton label={copy.loading} media lines={2} />}
      {status === "error" && (
        <Alert tone="bad" title={copy.error[0]}>
          <p>{copy.error[1]}</p>
          <Button size="sm" className="mt-2" onClick={onRetry}>
            {copy.retry}
          </Button>
        </Alert>
      )}
      {status === "expired" && <EmptyState icon={Clock} title={copy.expiredTitle} description={copy.expiredText} action={restart} />}
      {(status === "ready" || status === "selecting") &&
        (accounts.length === 0 ? (
          <EmptyState icon={SearchX} title={copy.emptyTitle} description={copy.emptyText} action={restart} />
        ) : (
          <ul className="grid gap-2" aria-busy={status === "selecting" || undefined}>
            {accounts.map((account) => (
              <li key={account.id}>
                <AccountOption
                  name={account.name}
                  detail={`${account.maskedEmail} · ${ROLE_NAMES[account.role][locale]}`}
                  avatarUrl={account.avatarUrl}
                  disabled={status === "selecting"}
                  onSelect={() => onSelect?.(account.id)}
                />
              </li>
            ))}
          </ul>
        ))}
    </AuthScreen>
  );
}
