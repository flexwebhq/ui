import { http, HttpResponse } from "msw";
import { fixtureRole } from "./handlers";
import { homeCardDataFor, homeCardsFor, homePendingFor, homeSuggestionsFor } from "./home";
import type { Locale } from "./types";

const toLocale = (header: string | null): Locale => (header?.toLowerCase().startsWith("en") ? "en" : "es");

/** MSW handlers of the home (`parameters.msw.handlers.home`). They answer for the Role toolbar's role, like `fixtureHandlers`. */
export const homeHandlers = [
  http.get("*/api/v1/home/cards", ({ request }) =>
    HttpResponse.json({ data: homeCardsFor(fixtureRole(), toLocale(request.headers.get("accept-language"))) }),
  ),
  http.get("*/api/v1/home/cards/:id", ({ request, params }) => {
    const data = homeCardDataFor(fixtureRole(), String(params.id), toLocale(request.headers.get("accept-language")));
    return data ? HttpResponse.json(data) : new HttpResponse(null, { status: 404 });
  }),
  http.get("*/api/v1/home/pending", ({ request }) =>
    HttpResponse.json({ data: homePendingFor(fixtureRole(), toLocale(request.headers.get("accept-language"))) }),
  ),
  http.get("*/api/v1/home/suggestions", ({ request }) =>
    HttpResponse.json({ data: homeSuggestionsFor(fixtureRole(), toLocale(request.headers.get("accept-language"))) }),
  ),
];
