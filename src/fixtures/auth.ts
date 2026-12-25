// Sign-in fixtures (F1). Wire types mirror the future flexwebhq/spec identity schemas (follow-up: validate them once
// spec #2 lands). Identity rules (ACL proposal 1.8): sign-in and recovery never reveal whether an account exists, a
// phone is never unique (verified phone -> account selector), and the second factor is optional.
import { http, HttpResponse } from "msw";
import { ROLES, sessionFor } from "./sessions";
import type { RoleId, User } from "./types";

export type SecondFactorMethod = "authenticator" | "passkey" | "sms";

/** `POST /api/v1/auth/login`. `identifier` is an email or a username. */
export type LoginRequest = { identifier: string; password: string };

/** An account with a second factor gets a challenge; one without it (2FA is optional) is signed in. */
export type LoginResponse =
  | { status: "signed-in" }
  | { status: "second-factor"; challengeId: string; methods: SecondFactorMethod[]; phoneHint: string | null };

/** `POST /api/v1/auth/second-factor` */
export type SecondFactorRequest = { challengeId: string; method: SecondFactorMethod; code: string };

/** `POST /api/v1/auth/recover`: always 202 with the same body. */
export type RecoverRequest = { identifier: string };

export type AuthErrorCode = "invalid_credentials" | "invalid_code" | "rate_limited" | "forbidden" | "expired";

/** Error body of the auth endpoints. `invalid_credentials` never says which part was wrong. */
export type AuthError = { error: { code: AuthErrorCode; retryAfterSeconds?: number } };

/** An account offered after verifying a phone number that several accounts share. */
export type PhoneAccount = { id: string; name: string; maskedEmail: string; role: RoleId; avatarUrl: string | null };

/** Invitation to a site (`GET /api/v1/invitations/{token}`); 410 `expired` when it is used, revoked or expired. */
export type Invitation = { token: string; email: string; siteName: string; invitedBy: string; role: RoleId; expiresAt: string };

export const DEMO_PASSWORD = "flexweb-demo";
export const DEMO_CODE = "123456";
export const DEMO_CHALLENGE = "chl_demo";
export const DEMO_PHONE_HINT = "•••• 4821";

export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  return `${local.slice(0, 1)}•••@${domain}`;
}

/** The demo user behind an email or a username (the email's local part). */
export function findAccount(identifier: string): User | undefined {
  const wanted = identifier.trim().toLowerCase();
  return ROLES.map((role) => sessionFor(role).user).find((user) => user.email === wanted || user.email.split("@")[0] === wanted);
}

/** Accounts that share the demo phone number. */
export function phoneAccounts(roles: RoleId[] = ["salesperson", "manager", "external-client"]): PhoneAccount[] {
  return roles.map((role) => {
    const { user } = sessionFor(role);
    return { id: user.id, name: user.name, maskedEmail: maskEmail(user.email), role, avatarUrl: user.avatarUrl };
  });
}

export function invitationFor(role: RoleId = "salesperson"): Invitation {
  const { user, site } = sessionFor(role);
  return { token: "inv_demo", email: user.email, siteName: site.name, invitedBy: sessionFor("site-admin").user.name, role, expiresAt: "2026-12-20T00:00:00Z" };
}

/** What the login and second-factor endpoints answer. */
type AuthResponse = LoginResponse | AuthError;

export function authError(status: number, code: AuthErrorCode, retryAfterSeconds?: number) {
  return HttpResponse.json<AuthResponse>({ error: retryAfterSeconds ? { code, retryAfterSeconds } : { code } }, { status });
}

/** Sign-in endpoints. A story replaces one with its own key, for example a 429 for the rate-limit state. */
export const authHandlers = [
  http.post("*/api/v1/auth/login", async ({ request }) => {
    const { identifier, password } = (await request.json()) as LoginRequest;
    if (!findAccount(identifier) || password !== DEMO_PASSWORD) return authError(401, "invalid_credentials");
    return HttpResponse.json<AuthResponse>({
      status: "second-factor",
      challengeId: DEMO_CHALLENGE,
      methods: ["authenticator", "passkey", "sms"],
      phoneHint: DEMO_PHONE_HINT,
    });
  }),
  http.post("*/api/v1/auth/second-factor", async ({ request }) => {
    const { challengeId, code } = (await request.json()) as SecondFactorRequest;
    if (challengeId !== DEMO_CHALLENGE) return authError(410, "expired");
    if (code !== DEMO_CODE) return authError(401, "invalid_code");
    return HttpResponse.json<AuthResponse>({ status: "signed-in" });
  }),
  http.post("*/api/v1/auth/recover", () => HttpResponse.json({ status: "sent" }, { status: 202 })),
];
