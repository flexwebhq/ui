// Story parameters shared by the users-and-access page stories. Every page answers from the access fixtures; a state
// story replaces handlers by key (`fixtures`, `access`), as in the #7 WorkspaceShell stories.
import { delay, http, HttpResponse } from "msw";
import { accessHandlers, resetAccessFixtures } from "@/fixtures/access";
import { fixtureHandlers } from "@/fixtures/handlers";
import { appsFor, sessionFor } from "@/fixtures/sessions";
import type { RoleId } from "@/fixtures/types";

const failure = () => new HttpResponse(null, { status: 500 });

export const accessParameters = { layout: "fullscreen", msw: { handlers: { fixtures: fixtureHandlers, access: accessHandlers } } };

/** The session and apps of one role, whatever the Role toolbar says: the per-role variants. */
export const asRole = (role: RoleId) => ({
  layout: "fullscreen",
  msw: {
    handlers: {
      fixtures: [
        http.get("*/api/v1/session", () => HttpResponse.json(sessionFor(role))),
        http.get("*/api/v1/apps", ({ request }) => HttpResponse.json({ data: appsFor(role, request.headers.get("accept-language")?.startsWith("en") ? "en" : "es") })),
      ],
      access: accessHandlers,
    },
  },
});

export const loadingParameters = { layout: "fullscreen", msw: { handlers: { fixtures: [http.get("*/api/v1/*", () => delay("infinite"))], access: [] } } };

/** The workspace loads; the section's own API fails. */
export const errorParameters = { layout: "fullscreen", msw: { handlers: { fixtures: fixtureHandlers, access: [http.all("*/api/v1/*", failure)] } } };

/** Every list of the section is empty. */
export const emptyParameters = {
  layout: "fullscreen",
  msw: {
    handlers: {
      fixtures: fixtureHandlers,
      access: [...["users", "invitations", "record-groups", "audit"].map((path) => http.get(`*/api/v1/${path}`, () => HttpResponse.json({ data: [] }))), ...accessHandlers],
    },
  },
};

/** `beforeEach` of every access stories file: forget the API changes of the previous story. */
export const resetAccess = () => resetAccessFixtures();
