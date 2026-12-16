import { http, HttpResponse } from "msw";
import { appsFor, sessionFor } from "./sessions";
import type { Locale, RoleId } from "./types";

// The role the fixtures answer for. Storybook's role toolbar sets it (.storybook/preview.tsx) before the story
// renders; tests set it directly.
let currentRole: RoleId = "site-admin";

export function setFixtureRole(role: RoleId) {
  currentRole = role;
}

/** The role the fixtures answer for, so other fixture handlers (for example `homeHandlers`) follow the Role toolbar. */
export function fixtureRole(): RoleId {
  return currentRole;
}

const toLocale = (header: string | null): Locale => (header?.toLowerCase().startsWith("en") ? "en" : "es");

/** Default MSW handlers of every story (`parameters.msw.handlers.fixtures`). A story overrides the key to change them. */
export const fixtureHandlers = [
  http.get("*/api/v1/session", () => HttpResponse.json(sessionFor(currentRole))),
  http.get("*/api/v1/apps", ({ request }) =>
    HttpResponse.json({ data: appsFor(currentRole, toLocale(request.headers.get("accept-language"))) }),
  ),
];
