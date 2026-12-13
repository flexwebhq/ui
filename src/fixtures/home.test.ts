// @vitest-environment node -- msw/node intercepts the Node fetch, not happy-dom's.
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { setFixtureRole } from "./handlers";
import { HOME_CARDS, HOME_PENDING, homeCardDataFor, homeCardsFor, homePendingFor } from "./home";
import { homeHandlers } from "./homeHandlers";
import { appsFor, ROLES } from "./sessions";

const cardIds = (role: (typeof ROLES)[number]) => homeCardsFor(role, "es").map((card) => card.id);

describe("home fixtures", () => {
  it("gives each role the cards the issue lists", () => {
    expect(cardIds("site-admin")).toEqual(expect.arrayContaining(["users-invitations", "changes-review", "installed-apps"]));
    expect(cardIds("editor")).toEqual(["changes-review", "pages-media"]);
    expect(cardIds("salesperson")).toEqual(["my-clients", "my-quotes"]);
    expect(cardIds("external-client")).toEqual(["my-quotes"]);
  });

  it("never places a card, or a pending entry, of an app the role cannot see", () => {
    for (const role of ROLES) {
      const visible = new Set(appsFor(role, "es").map((app) => app.id));
      for (const card of homeCardsFor(role, "es")) expect(visible, `${role}: ${card.id}`).toContain(card.appId);
      for (const entry of homePendingFor(role, "en")) expect(visible, `${role}: ${entry.id}`).toContain(entry.appId);
    }
    expect(homeCardsFor("editor", "es").some((card) => card.appId === "crm")).toBe(false);
    expect(homeCardsFor("salesperson", "es").some((card) => card.appId === "users")).toBe(false);
  });

  it("shows only own records: the client sees its quotes, not the salesperson's drafts", () => {
    const client = homeCardDataFor("external-client", "my-quotes", "en")!.items.map((item) => item.id);
    const salesperson = homeCardDataFor("salesperson", "my-quotes", "en")!.items.map((item) => item.id);
    expect(client).toEqual(["q-1042", "q-1039"]);
    expect(salesperson).toContain("q-1043");
    expect(homePendingFor("external-client", "es").map((entry) => entry.id)).toEqual(["answer-quote"]);
  });

  it("answers no data for a card the role cannot see", () => {
    expect(homeCardDataFor("editor", "my-clients", "es")).toBeUndefined();
    expect(homeCardDataFor("editor", "nope", "es")).toBeUndefined();
  });

  it("has copy in both languages", () => {
    for (const row of [...HOME_CARDS.flatMap((card) => [card, ...card.items]), ...HOME_PENDING]) {
      const text = "title" in row ? row.title : undefined;
      expect(text?.es && text.en, row.id).toBeTruthy();
    }
  });
});

describe("homeHandlers", () => {
  const server = setupServer(...homeHandlers);
  beforeAll(() => server.listen());
  afterAll(() => server.close());

  it("answer for the fixture role and language", async () => {
    setFixtureRole("salesperson");
    const cards = await (await fetch("http://x/api/v1/home/cards", { headers: { "accept-language": "en" } })).json();
    expect(cards.data.map((card: { title: string }) => card.title)).toEqual(["My clients", "My quotes"]);
    expect((await fetch("http://x/api/v1/home/cards/users-invitations")).status).toBe(404);
    const quotes = await (await fetch("http://x/api/v1/home/cards/my-quotes")).json();
    expect(quotes.items[0].title).toBe("Q-1042 · Letreros de fachada");
    const pending = await (await fetch("http://x/api/v1/home/pending")).json();
    expect(pending.data.map((entry: { id: string }) => entry.id)).toEqual(["call-client", "agent-summary"]);
    setFixtureRole("site-admin");
  });
});
