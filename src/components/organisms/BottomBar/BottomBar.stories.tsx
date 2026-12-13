import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, type Locale } from "@/docs/locale";
import { useRole } from "@/docs/role";
import { inViewport } from "@/docs/viewports";
import { sessionFor } from "@/fixtures";
import { BottomBar, type BottomBarCopy, type BottomBarProps } from "./BottomBar";

const COPY: Record<Locale, BottomBarCopy> = {
  es: {
    label: "Estado del espacio de trabajo",
    environment: { production: "Producción", staging: "Preproducción", development: "Desarrollo" },
    pending: (n) => (n === 0 ? "Sin cambios pendientes" : n === 1 ? "1 cambio pendiente" : `${n} cambios pendientes`),
    tasks: (n) => (n === 1 ? "1 tarea en curso" : `${n} tareas en curso`),
    agent: { idle: "Agente en reposo", working: "Agente trabajando", offline: "Agente sin conexión" },
  },
  en: {
    label: "Workspace status",
    environment: { production: "Production", staging: "Staging", development: "Development" },
    pending: (n) => (n === 0 ? "No pending changes" : n === 1 ? "1 pending change" : `${n} pending changes`),
    tasks: (n) => (n === 1 ? "1 running task" : `${n} running tasks`),
    agent: { idle: "Agent idle", working: "Agent working", offline: "Agent offline" },
  },
};

type DemoProps = Partial<Omit<BottomBarProps, "copy">>;

function Demo(props: DemoProps) {
  const copy = useCopy(COPY);
  const { site } = sessionFor(useRole());
  return <BottomBar environment={site.environment} pendingChanges={3} runningTasks={1} agent="idle" copy={copy} {...props} />;
}

const meta = {
  title: "03 Organisms/BottomBar",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The workspace status bar: environment (icon and text, never color alone), pending changes, running tasks and agent status. It is a labelled region, not a footer, to avoid a second contentinfo landmark. On narrow containers only the icons stay, with accessible names.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Staging: Story = { args: { environment: "staging" } };
export const Production: Story = { args: { environment: "production" } };
export const Development: Story = { args: { environment: "development" } };
export const NothingPending: Story = { args: { pendingChanges: 0, runningTasks: 0 } };
export const AgentWorking: Story = { args: { agent: "working", runningTasks: 2 } };
export const AgentOffline: Story = { args: { agent: "offline" } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
