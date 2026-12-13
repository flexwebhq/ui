import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse } from "msw";
import { useEffect, useState } from "react";
import { Badge, Heading, Text } from "@/components/atoms";
import { useCopy, useLocale } from "@/docs/locale";
import { ROLE_NAMES, useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import type { App, Session } from "@/fixtures";

type State = { status: "loading" } | { status: "error" } | { status: "data"; session: Session; apps: App[] };

// What a page story does: fetch through MSW (never a real API) with the toolbar language, and render every state.
function SessionPreview() {
  const locale = useLocale();
  const role = useRole();
  const copy = useCopy({
    es: { title: "Sesión de demostración", loading: "Cargando la sesión", error: "No se pudo cargar la sesión", apps: "Apps visibles" },
    en: { title: "Demo session", loading: "Loading the session", error: "Could not load the session", apps: "Visible apps" },
  });
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    let live = true;
    const get = (path: string) =>
      fetch(path, { headers: { "accept-language": locale } }).then((response) => {
        if (!response.ok) throw new Error(`${path}: ${response.status}`);
        return response.json();
      });
    Promise.all([get("/api/v1/session"), get("/api/v1/apps")])
      .then(([session, apps]) => live && setState({ status: "data", session, apps: apps.data }))
      .catch(() => live && setState({ status: "error" }));
    return () => {
      live = false;
    };
  }, [locale, role]);

  return (
    <main className="grid gap-4 bg-page p-6 @max-sm:p-4">
      <Heading level={1} size="xl">
        {copy.title}
      </Heading>
      {/* Page stories use the Skeleton and Alert molecules for these two states. */}
      {state.status === "loading" && (
        <Text role="status" tone="muted">
          {copy.loading}
        </Text>
      )}
      {state.status === "error" && (
        <Text role="alert" tone="bad">
          {copy.error}
        </Text>
      )}
      {state.status === "data" && (
        <>
          <Text>
            {state.session.user.name} · <Badge tone="accent">{ROLE_NAMES[state.session.role][locale]}</Badge>
          </Text>
          <Heading level={2} size="base">
            {copy.apps}
          </Heading>
          <ul className="grid gap-2 @md:grid-cols-2">
            {state.apps.map((app) => (
              <li key={app.id} className="rounded-md bg-surface p-3 shadow-ring">
                <Text weight="medium">{app.name}</Text>
                <Text size="sm" tone="muted">
                  {app.menu.map((entry) => entry.label).join(" · ")}
                </Text>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

const meta = {
  title: "00 Foundations/Page stories",
  component: SessionPreview,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "How a page story gets its data. Stories never call a real API: Mock Service Worker answers from typed fixtures in `src/fixtures/` (types mirror the future `spec` schemas).",
          "- **Handlers**: every story gets `parameters.msw.handlers.fixtures` (`GET /api/v1/session`, `GET /api/v1/apps`). A story replaces that key or adds its own, for example `msw: { handlers: { session: [http.get(...)] } }`.",
          "- **Role** toolbar (site admin, editor, salesperson, manager, external client) feeds the fixtures: the handlers answer with that role's session and the apps its permission list grants. `useRole()` reads it in a story.",
          "- **Copy**: `useCopy({ es, en })` and `useLocale()` follow the Content toolbar; send the language as `Accept-Language` and the fixtures answer in it.",
          "- **Viewports**: `decorators: [inViewport(\"mobile\" | \"tablet\" | \"desktop\")]` renders the story in a frame of the preset size that is a CSS size container, so `@container` layouts adapt in every story, docs page and a11y run. The Viewport toolbar lists the same presets.",
          "- **States**: empty, loading, data, error and no permission, each one story with its own handlers.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof SessionPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = {};
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Loading: Story = {
  parameters: { msw: { handlers: { fixtures: [http.get("*/api/v1/*", () => delay("infinite"))] } } },
};
export const Failure: Story = {
  name: "Error",
  parameters: { msw: { handlers: { fixtures: [http.get("*/api/v1/*", () => new HttpResponse(null, { status: 500 }))] } } },
};
