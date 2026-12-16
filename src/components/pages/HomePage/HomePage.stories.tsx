import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse, type RequestHandler } from "msw";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/atoms";
import { PendingItem } from "@/components/molecules";
import { appIcon, DashboardCard, MetricCard } from "@/components/organisms";
import { WorkspaceShell } from "@/components/templates";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { useAgentMessages, useWorkspaceCopy } from "@/docs/workspace-copy";
import { ROLES, appsFor, sessionFor, setFixtureRole, type App, type RoleId, type Session } from "@/fixtures";
import { fixtureRole } from "@/fixtures/handlers";
import { HOME_APP, homeCardsFor, homePendingFor, homeSuggestionsFor, type HomeCardData, type HomeCardRef, type HomeSuggestion, type PendingEntry } from "@/fixtures/home";
import { homeHandlers } from "@/fixtures/homeHandlers";
import { HomePage } from "./HomePage";

type Load =
  | { status: "loading" }
  | { status: "error"; key: string }
  | { status: "data"; key: string; session: Session; apps: App[]; cards: HomeCardRef[]; pending: PendingEntry[]; suggestions: HomeSuggestion[] };
// Each card has its own data call and its own state: a 403 degrades that card only.
type CardState = { status: "loading" } | { status: "ready"; data: HomeCardData } | { status: "error" } | { status: "forbidden" };

type DemoProps = {
  /** `shell`: the workspace; `site`: the account area inside a minimal public site, no workspace shell. */
  frame?: "shell" | "site";
  defaultCollapsed?: boolean;
  /** Shows a labeled Role select above the page that overrides the Role toolbar (the role-switch play test). */
  roleSwitch?: boolean;
};

const toneFor = (tone: string | undefined) => (tone === "ok" || tone === "bad" || tone === "accent" || tone === "neutral" ? tone : undefined);

// Data comes through MSW with the toolbar language: session, apps, the card list, the pending list and the agent's
// suggestions, then each card's own data.
function HomeDemo({ frame = "shell", defaultCollapsed, roleSwitch }: DemoProps) {
  const locale = useLocale();
  const [mode, setMode] = useState<"light" | "dark">(() => (document.documentElement.dataset.mode === "dark" ? "dark" : "light"));
  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    document.documentElement.dataset.mode = next;
    setMode(next);
  };
  const toolbarRole = useRole();
  const [override, setOverride] = useState<RoleId>();
  const role = override ?? toolbarRole;
  const workspace = useWorkspaceCopy();
  const agentMessages = useAgentMessages();
  const text = useCopy({
    es: {
      home: "Inicio", hello: (name: string) => `Hola, ${name}`, description: "Pedile al copiloto lo que necesites; abajo está lo que te espera hoy.", user: "Usuario", roleSelect: "Rol",
      ask: "¿Qué necesitás hoy?",
      page: {
        agent: "Copiloto", suggestions: "Sugerencias", metrics: "Tus números",
        cards: "Tus apps", pending: "Para hoy", pendingCount: (n: number) => `${n} pendientes`, noPending: "No tienes nada pendiente hoy.", loading: "Cargando tu inicio",
        errorTitle: "No se pudo cargar tu inicio", errorBody: "Reintenta en unos minutos.", retry: "Reintentar",
        emptyTitle: "Todavía no hay apps instaladas", emptyDescription: "Cuando se instale una app, sus tarjetas aparecerán aquí.",
      },
      card: { loading: "Cargando la tarjeta", errorTitle: "No se pudo cargar esta tarjeta", retry: "Reintentar", forbiddenTitle: "Sin acceso a estos datos", forbiddenDescription: "Tu rol puede usar la app, pero no ver esta información." },
      install: "Instalar una app",
      site: { nav: "Principal", links: ["Inicio", "Servicios", "Contacto"], account: "Mi cuenta" },
    },
    en: {
      home: "Home", hello: (name: string) => `Hello, ${name}`, description: "Ask the copilot for anything; below is what is waiting for you today.", user: "User", roleSelect: "Role",
      ask: "What do you need today?",
      page: {
        agent: "Copilot", suggestions: "Suggestions", metrics: "Your numbers",
        cards: "Your apps", pending: "For today", pendingCount: (n: number) => `${n} pending`, noPending: "Nothing is pending for you today.", loading: "Loading your home",
        errorTitle: "Could not load your home", errorBody: "Try again in a few minutes.", retry: "Retry",
        emptyTitle: "No apps installed yet", emptyDescription: "When an app is installed, its cards will appear here.",
      },
      card: { loading: "Loading the card", errorTitle: "Could not load this card", retry: "Retry", forbiddenTitle: "No access to this data", forbiddenDescription: "Your role can use the app but not see this information." },
      install: "Install an app",
      site: { nav: "Main", links: ["Home", "Services", "Contact"], account: "My account" },
    },
  });
  const [attempt, setAttempt] = useState(0);
  // Results carry the request key (language, role, attempt): a result of another key is stale, so the page shows loading until the new one lands.
  const key = `${locale}:${role}:${attempt}`;
  const [stored, setLoad] = useState<Load>({ status: "loading" });
  const [cardStates, setCardStates] = useState<Record<string, CardState>>({});
  const load: Load = stored.status !== "loading" && stored.key === key ? stored : { status: "loading" };

  const get = useCallback(
    (path: string) =>
      fetch(path, { headers: { "accept-language": locale } }).then((response) => {
        if (!response.ok) throw Object.assign(new Error(`${path}: ${response.status}`), { status: response.status });
        return response.json();
      }),
    [locale],
  );
  const loadCard = useCallback(
    (id: string, requestKey: string) => {
      const slot = `${requestKey}|${id}`;
      setCardStates((states) => ({ ...states, [slot]: { status: "loading" } }));
      get(`/api/v1/home/cards/${id}`).then(
        (data: HomeCardData) => setCardStates((states) => ({ ...states, [slot]: { status: "ready", data } })),
        (error: { status?: number }) => setCardStates((states) => ({ ...states, [slot]: { status: error.status === 403 ? "forbidden" : "error" } })),
      );
    },
    [get],
  );

  useEffect(() => {
    let live = true;
    Promise.all([get("/api/v1/session"), get("/api/v1/apps"), get("/api/v1/home/cards"), get("/api/v1/home/pending"), get("/api/v1/home/suggestions")]).then(
      ([session, apps, cards, pending, suggestions]) => {
        if (!live) return;
        setLoad({ status: "data", key, session, apps: apps.data, cards: cards.data, pending: pending.data, suggestions: suggestions.data });
        for (const card of cards.data as HomeCardRef[]) loadCard(card.id, key);
      },
      () => live && setLoad({ status: "error", key }),
    );
    return () => {
      live = false;
    };
  }, [get, loadCard, key]);

  const session = load.status === "data" ? load.session : undefined;
  const apps = load.status === "data" ? load.apps : [];
  const pending = load.status === "data" ? load.pending : [];
  const cards = load.status === "data" ? load.cards : [];
  const suggestions = load.status === "data" ? load.suggestions : [];
  const number = new Intl.NumberFormat(locale);
  // A card's numbers become metric cards once its own data call answers; a card that fails or answers 403 has none.
  const metrics = cards.flatMap((ref) => {
    const app = apps.find((item) => item.id === ref.appId);
    const state = cardStates[`${key}|${ref.id}`];
    if (!app || state?.status !== "ready") return [];
    return state.data.stats.map((stat) => (
      <MetricCard key={`${ref.id}-${stat.id}`} icon={appIcon(app.icon)} title={stat.label} value={number.format(stat.value)} context={ref.title} headingLevel={3} />
    ));
  });
  const homeApp = HOME_APP[locale];
  const firstName = session?.user.name.split(" ")[0];
  const empty = load.status === "data" && cards.length === 0 && pending.length === 0;
  const status = load.status === "data" ? (empty ? "empty" : "ready") : load.status;

  const page = (
    <HomePage
      title={firstName ? text.hello(firstName) : text.home}
      role={session?.role ?? role}
      roleLabel={ROLE_NAMES[session?.role ?? role][locale]}
      description={text.description}
      status={status}
      suggestions={suggestions.map((suggestion) => suggestion.text)}
      metrics={metrics.length > 0 ? metrics : undefined}
      pending={pending.map((entry) => ({ id: entry.id, title: entry.title, meta: entry.meta, href: entry.href, status: entry.status && { label: entry.status.label, tone: toneFor(entry.status.tone) } }))}
      copy={{ ...text.page, composer: { ...workspace.agent, composer: text.ask } }}
      emptyAction={(session?.role ?? role) === "site-admin" ? <Button variant="primary">{text.install}</Button> : undefined}
      onRetry={() => setAttempt((n) => n + 1)}
    >
      {cards.map((ref) => {
        // A card of an app that is not in the visible apps is never placed: no ghost app.
        const app = apps.find((item) => item.id === ref.appId);
        const state = cardStates[`${key}|${ref.id}`] ?? { status: "loading" };
        if (!app) return null;
        return (
          <DashboardCard key={ref.id} appName={app.name} appIcon={app.icon} title={ref.title} status={state.status} copy={text.card} headingLevel={3} onRetry={() => loadCard(ref.id, key)}>
            {state.status === "ready" && (
              <ul className="divide-y divide-line">
                {state.data.items.map((item) => (
                  <PendingItem key={item.id} title={item.title} meta={item.meta} href={item.href} status={item.status && { label: item.status.label, tone: toneFor(item.status.tone) }} />
                ))}
              </ul>
            )}
          </DashboardCard>
        );
      })}
    </HomePage>
  );

  let content: ReactNode;
  if (frame === "site") {
    const links = text.site.links.map((label, index) => ({ label, href: `#${index}` }));
    content = (
      <div className="@container flex min-h-full flex-col bg-page text-ink">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-6 py-3 @max-sm:px-4">
          <span className="text-lg font-semibold">{session?.site.name ?? ""}</span>
          <nav aria-label={text.site.nav}>
            <ul className="flex flex-wrap gap-4 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-ink-2 hover:underline">{link.label}</a>
                </li>
              ))}
              <li>
                <a href="#account" aria-current="page" className="font-medium text-accent-ink hover:underline">{text.site.account}</a>
              </li>
            </ul>
          </nav>
        </header>
        <main className="flex-1">{page}</main>
      </div>
    );
  } else {
    content = (
      <WorkspaceShell
        apps={[homeApp, ...apps]}
        activeAppId="home"
        activeEntryId={homeApp.menu[0]?.id}
        tabs={[{ id: "tab-home", appId: "home", label: homeApp.name, href: "#home" }]}
        activeTabId="tab-home"
        user={session?.user ?? { name: text.user, avatarUrl: null }}
        userDetail={session && ROLE_NAMES[session.role][locale]}
        site={{ name: session?.site.name ?? "Flexweb", environment: session?.site.environment ?? "development" }}
        pendingChanges={pending.filter((entry) => entry.kind === "change").length}
        runningJobs={pending.filter((entry) => entry.kind === "agent-task" && entry.status?.tone === "ok").length}
        unreadNotifications={0}
        mode={mode}
        onToggleMode={toggleMode}
        defaultAgentMode="closed"
        agentMessages={agentMessages}
        loading={load.status === "loading"}
        defaultCollapsed={defaultCollapsed}
        copy={workspace}
      >
        {page}
      </WorkspaceShell>
    );
  }

  if (!roleSwitch) return content;
  return (
    <div className="flex h-full flex-col bg-page">
      <div className="flex items-center gap-2 border-b border-line bg-surface p-3">
        <label htmlFor="home-role" className="text-sm font-medium text-ink">{text.roleSelect}</label>
        <select
          id="home-role"
          value={role}
          onChange={(event) => {
            const next = event.target.value as RoleId;
            setFixtureRole(next);
            setOverride(next);
          }}
          className="h-8 rounded-md bg-field px-2 text-base text-ink shadow-ring"
        >
          {ROLES.map((id) => (
            <option key={id} value={id}>{ROLE_NAMES[id][locale]}</option>
          ))}
        </select>
      </div>
      <div className="min-h-0 flex-1">{content}</div>
    </div>
  );
}

const meta = {
  title: "05 Pages/Home",
  component: HomeDemo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "The home of each role (F2): in one screen, what that person has to do today. It renders inside the workspace shell's `<main>` and **leads with the agent**: a greeting with the role, a large composer (\"¿Qué necesitás hoy?\", the AgentPanel's `AgentComposer`) and the role's **suggestions**; then the **pending** list (changes to review, agent tasks, invitations), the apps' numbers as `MetricCard`s and the **cards** each visible app contributes (`DashboardCard`). Environment, pending changes and jobs are chips of the top bar; there is no bottom bar.",
          "- **ACL rule**: everything is closed by default. An app without permission appears nowhere: not in the rail, the sidebar, the tabs, the agent's suggestions, the metrics, the cards or the pending list. The page never checks permissions; it shows what the API returns for the session, and a card whose app is not visible is never placed.",
          "- **No permission**: when one card's own data call answers 403, that card degrades to a notice. The app stays visible and the other cards are unaffected.",
          "- Data arrives through MSW (`/api/v1/session`, `/api/v1/apps`, `/api/v1/home/cards`, `/api/v1/home/cards/:id`, `/api/v1/home/pending`, `/api/v1/home/suggestions`) for the Role toolbar's role, in the toolbar language. Each role has desktop, tablet and mobile stories and the states empty (new site, nothing installed), loading, error and no permission.",
          "- **ExternalClientAccountArea**: the same page for the external client as the account area of the public site, without the workspace shell.",
          "- **RoleSwitch**: a `play` test that switches the role and checks that the visible apps, suggestions, cards and pending items change.",
        ].join("\n"),
      },
    },
    msw: { handlers: { home: homeHandlers } },
  },
} satisfies Meta<typeof HomeDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

const as = (role: RoleId): Story["parameters"] => ({ initialGlobals: { role } });
const json = (data: object) => HttpResponse.json(data);
const toLocale = (header: string | null) => (header?.toLowerCase().startsWith("en") ? "en" : "es");

// A new site with nothing installed: no cards, nothing pending, and only the apps every user has (account, users).
const emptyHandlers = {
  fixtures: [
    http.get("*/api/v1/session", () => json(sessionFor(fixtureRole()))),
    http.get("*/api/v1/apps", ({ request }) =>
      json({ data: appsFor(fixtureRole(), toLocale(request.headers.get("accept-language"))).filter((app) => app.id === "account" || app.id === "users") }),
    ),
  ],
  home: [
    http.get("*/api/v1/home/cards", () => json({ data: [] })),
    http.get("*/api/v1/home/pending", () => json({ data: [] })),
    http.get("*/api/v1/home/suggestions", () => json({ data: [] })),
  ],
};
const loadingHandlers = {
  fixtures: [http.get("*/api/v1/*", () => delay("infinite"))],
  home: [http.get("*/api/v1/home/*", () => delay("infinite"))],
};
const errorHandlers = { home: [http.get("*/api/v1/home/cards", () => new HttpResponse(null, { status: 500 })), ...homeHandlers] };
// One card's own data call answers 403 while the app stays visible.
const forbiddenHandlers = (cardId: string) => ({ home: [http.get(`*/api/v1/home/cards/${cardId}`, () => new HttpResponse(null, { status: 403 })), ...homeHandlers] });

const desktop = (role: RoleId): Story => ({ decorators: [inViewport("desktop")], parameters: as(role) });
const tablet = (role: RoleId): Story => ({ args: { defaultCollapsed: true }, decorators: [inViewport("tablet")], parameters: as(role) });
const mobile = (role: RoleId): Story => ({ decorators: [inViewport("mobile")], parameters: as(role) });
const state = (role: RoleId, handlers: Record<string, RequestHandler[]>): Story => ({
  decorators: [inViewport("desktop")],
  parameters: { ...as(role), msw: { handlers } },
});

export const SiteAdmin: Story = desktop("site-admin");
export const Editor: Story = desktop("editor");
export const Salesperson: Story = desktop("salesperson");
export const ExternalClient: Story = desktop("external-client");

export const SiteAdminTablet: Story = tablet("site-admin");
export const EditorTablet: Story = tablet("editor");
export const SalespersonTablet: Story = tablet("salesperson");
export const ExternalClientTablet: Story = tablet("external-client");

export const SiteAdminMobile: Story = mobile("site-admin");
export const EditorMobile: Story = mobile("editor");
export const SalespersonMobile: Story = mobile("salesperson");
export const ExternalClientMobile: Story = mobile("external-client");

export const SiteAdminEmpty: Story = state("site-admin", emptyHandlers);
export const EditorEmpty: Story = state("editor", emptyHandlers);
export const SalespersonEmpty: Story = state("salesperson", emptyHandlers);
export const ExternalClientEmpty: Story = state("external-client", emptyHandlers);

export const SiteAdminLoading: Story = state("site-admin", loadingHandlers);
export const EditorLoading: Story = state("editor", loadingHandlers);
export const SalespersonLoading: Story = state("salesperson", loadingHandlers);
export const ExternalClientLoading: Story = state("external-client", loadingHandlers);

export const SiteAdminError: Story = { ...state("site-admin", errorHandlers), name: "Error (site admin)" };
export const EditorError: Story = { ...state("editor", errorHandlers), name: "Error (editor)" };
export const SalespersonError: Story = { ...state("salesperson", errorHandlers), name: "Error (salesperson)" };
export const ExternalClientError: Story = { ...state("external-client", errorHandlers), name: "Error (external client)" };

export const SiteAdminNoPermission: Story = state("site-admin", forbiddenHandlers("users-invitations"));
export const EditorNoPermission: Story = state("editor", forbiddenHandlers("pages-media"));
export const SalespersonNoPermission: Story = state("salesperson", forbiddenHandlers("my-clients"));
export const ExternalClientNoPermission: Story = state("external-client", forbiddenHandlers("my-quotes"));

export const ExternalClientAccountArea: Story = { args: { frame: "site" }, decorators: [inViewport("desktop")], parameters: as("external-client") };
export const ExternalClientAccountAreaMobile: Story = { args: { frame: "site" }, decorators: [inViewport("mobile")], parameters: as("external-client") };

// T2: switching the role changes the visible apps, in the rail and in the cards and pending list. Names come from the
// fixtures, so the test follows them; the toolbar language is Spanish by default.
export const RoleSwitch: Story = {
  args: { roleSwitch: true },
  decorators: [inViewport("desktop")],
  parameters: as("site-admin"),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The shell renders the rail twice (column and bottom navigation); container queries hide one of them.
    const railNames = () =>
      within(canvas.getAllByRole("navigation", { name: "Apps" })[0]!)
        .getAllByRole("button")
        .map((button) => button.textContent?.trim());
    const loaded = async (role: RoleId) => {
      for (const card of homeCardsFor(role, "es")) await canvas.findByRole("heading", { name: card.title });
    };
    const select = canvas.getByLabelText("Rol");

    await loaded("site-admin");
    expect(canvas.getByRole("textbox", { name: "¿Qué necesitás hoy?" })).toBeTruthy();
    for (const suggestion of homeSuggestionsFor("site-admin", "es")) await canvas.findByRole("button", { name: suggestion.text });
    await waitFor(() => expect(railNames()).toEqual(expect.arrayContaining(["Usuarios y permisos", "CRM"])));

    await userEvent.selectOptions(select, "editor");
    await loaded("editor");
    await waitFor(() => expect(railNames()).not.toEqual(expect.arrayContaining(["CRM"])));
    expect(railNames()).not.toContain("Usuarios y permisos");
    expect(railNames()).toContain("Páginas");
    const editorCards = homeCardsFor("editor", "es").map((card) => card.title);
    for (const card of homeCardsFor("site-admin", "es").filter((card) => !editorCards.includes(card.title)))
      expect(canvas.queryByRole("heading", { name: card.title })).toBeNull();
    const editorSuggestions = homeSuggestionsFor("editor", "es").map((suggestion) => suggestion.text);
    for (const text of editorSuggestions) await canvas.findByRole("button", { name: text });
    for (const suggestion of homeSuggestionsFor("site-admin", "es").filter((suggestion) => !editorSuggestions.includes(suggestion.text)))
      expect(canvas.queryByRole("button", { name: suggestion.text })).toBeNull();
    const editorPending = homePendingFor("editor", "es").map((entry) => entry.title);
    for (const entry of homePendingFor("site-admin", "es").filter((entry) => !editorPending.includes(entry.title)))
      expect(canvas.queryByText(entry.title)).toBeNull();

    await userEvent.selectOptions(select, "external-client");
    await loaded("external-client");
    await waitFor(() => expect(railNames()).toEqual(["Inicio", "Cotizador", "Mi cuenta"]));
    for (const card of homeCardsFor("editor", "es")) expect(canvas.queryByRole("heading", { name: card.title })).toBeNull();
  },
};
