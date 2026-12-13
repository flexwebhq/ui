// @vitest-environment node -- msw/node intercepts the Node fetch, not happy-dom's.
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEMO_CHALLENGE, DEMO_CODE, DEMO_PASSWORD, authHandlers, findAccount, maskEmail, phoneAccounts, sessionFor } from ".";

const server = setupServer(...authHandlers);
beforeAll(() => server.listen());
afterAll(() => server.close());

const post = (path: string, body: unknown) =>
  fetch(`http://localhost${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

describe("auth fixtures", () => {
  it("finds an account by email or username", () => {
    const { user } = sessionFor("salesperson");
    expect(findAccount(user.email)?.id).toBe(user.id);
    expect(findAccount("carla")?.id).toBe(user.id);
    expect(findAccount("nobody@example.com")).toBeUndefined();
  });

  it("masks emails and lists the accounts that share the demo phone", () => {
    expect(maskEmail("carla@example.com")).toBe("c•••@example.com");
    const accounts = phoneAccounts();
    expect(accounts.length).toBeGreaterThan(1);
    expect(accounts.every((account) => account.maskedEmail.includes("•••"))).toBe(true);
  });
});

describe("authHandlers", () => {
  it("asks for a second factor after a valid password", async () => {
    const response = await post("/api/v1/auth/login", { identifier: sessionFor("manager").user.email, password: DEMO_PASSWORD });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "second-factor", challengeId: DEMO_CHALLENGE });
  });

  it("answers the same for a wrong password and an unknown account (never reveals existence)", async () => {
    const wrong = await post("/api/v1/auth/login", { identifier: sessionFor("manager").user.email, password: "nope" });
    const unknown = await post("/api/v1/auth/login", { identifier: "nobody@example.com", password: DEMO_PASSWORD });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(await wrong.json()).toEqual(await unknown.json());
  });

  it("signs in with the demo code and rejects any other", async () => {
    const ok = await post("/api/v1/auth/second-factor", { challengeId: DEMO_CHALLENGE, method: "authenticator", code: DEMO_CODE });
    expect(await ok.json()).toEqual({ status: "signed-in" });
    const bad = await post("/api/v1/auth/second-factor", { challengeId: DEMO_CHALLENGE, method: "authenticator", code: "000000" });
    expect(bad.status).toBe(401);
    expect(await bad.json()).toEqual({ error: { code: "invalid_code" } });
  });

  it("confirms a recovery request the same way whether or not the account exists", async () => {
    const known = await post("/api/v1/auth/recover", { identifier: sessionFor("site-admin").user.email });
    const unknown = await post("/api/v1/auth/recover", { identifier: "nobody@example.com" });
    expect(known.status).toBe(202);
    expect(unknown.status).toBe(202);
    expect(await known.json()).toEqual(await unknown.json());
  });
});
