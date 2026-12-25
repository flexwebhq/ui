import { useState } from "react";
import { Heading } from "../../atoms/Heading/Heading";
import { Text } from "../../atoms/Text/Text";
import { Login, type LoginStatus } from "../Login/Login";
import { SecondFactor, type SecondFactorStatus } from "../SecondFactor/SecondFactor";
import { useCopy, useLocale } from "@/docs/locale";
import type { AuthError, Brand, LoginRequest, LoginResponse, Session } from "@/fixtures";

type Step =
  | { name: "login"; status: LoginStatus; retryInMinutes?: number }
  | { name: "second-factor"; status: SecondFactorStatus; challengeId: string; phoneHint: string | null; method: "authenticator" | "sms" }
  | { name: "landing"; session: Session };

async function post<T>(path: string, body: unknown, locale: string): Promise<{ ok: true; data: T } | { ok: false; error: AuthError["error"] }> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", "accept-language": locale },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  return response.ok ? { ok: true, data: json as T } : { ok: false, error: (json as AuthError | null)?.error ?? { code: "forbidden" } };
}

/** "Inicio" (F2) placeholder: the Workspace shell template of #7 replaces it. */
function Landing({ session }: { session: Session }) {
  const copy = useCopy({
    es: { title: "Inicio", hello: `Hola, ${session.user.name}.`, note: "Acá se abre el espacio de trabajo." },
    en: { title: "Home", hello: `Hi, ${session.user.name}.`, note: "The workspace opens here." },
  });
  return (
    <main className="grid min-h-full content-start gap-2 bg-page p-8">
      <Heading level={1}>{copy.title}</Heading>
      <Text>{copy.hello}</Text>
      <Text tone="muted">{copy.note}</Text>
    </main>
  );
}

/**
 * The F1 flow against the API (MSW in stories): login, second factor, then the session and the landing page.
 * Errors map to the screens' states; the login error never says which part was wrong.
 */
export function SignInFlow({ brand }: { brand: Brand }) {
  const locale = useLocale();
  const [step, setStep] = useState<Step>({ name: "login", status: "idle" });

  const login = async (request: LoginRequest) => {
    setStep({ name: "login", status: "submitting" });
    const result = await post<LoginResponse>("/api/v1/auth/login", request, locale);
    if (!result.ok) {
      const { code, retryAfterSeconds = 900 } = result.error;
      const status: LoginStatus = code === "rate_limited" ? "rate-limited" : code === "forbidden" ? "forbidden" : "invalid";
      return setStep({ name: "login", status, retryInMinutes: Math.ceil(retryAfterSeconds / 60) });
    }
    if (result.data.status === "signed-in") return land();
    setStep({ name: "second-factor", status: "idle", challengeId: result.data.challengeId, phoneHint: result.data.phoneHint, method: "authenticator" });
  };

  const verify = async (code: string) => {
    if (step.name !== "second-factor") return;
    setStep({ ...step, status: "submitting" });
    const result = await post<LoginResponse>("/api/v1/auth/second-factor", { challengeId: step.challengeId, method: step.method, code }, locale);
    if (result.ok) return land();
    const status: SecondFactorStatus = result.error.code === "rate_limited" ? "rate-limited" : result.error.code === "expired" ? "expired" : "invalid";
    setStep({ ...step, status });
  };

  const land = async () => {
    const response = await fetch("/api/v1/session", { headers: { "accept-language": locale } });
    if (!response.ok) return setStep({ name: "login", status: "forbidden" });
    setStep({ name: "landing", session: (await response.json()) as Session });
  };

  if (step.name === "landing") return <Landing session={step.session} />;
  if (step.name === "second-factor") {
    return (
      <SecondFactor
        // Switching to the SMS fallback starts with an empty code.
        key={step.method}
        brand={brand}
        status={step.status}
        method={step.method}
        phoneHint={step.phoneHint}
        onSubmit={verify}
        onUseSms={() => setStep({ ...step, method: "sms", status: "idle" })}
        onRestart={() => setStep({ name: "login", status: "idle" })}
      />
    );
  }
  return <Login brand={brand} status={step.status} retryInMinutes={step.retryInMinutes} onSubmit={login} />;
}
