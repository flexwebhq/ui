import type { Meta, StoryObj } from "@storybook/react-vite";
import { useCopy, type Locale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { AgentPanel, type AgentMessage, type AgentPanelCopy, type AgentPanelProps } from "./AgentPanel";

const COPY: Record<Locale, AgentPanelCopy & { demo: AgentMessage[] }> = {
  es: {
    title: "Agente",
    open: "Abrir el agente",
    close: "Cerrar el agente",
    messages: "Conversación",
    composer: "Escribe al agente",
    send: "Enviar",
    working: "El agente está trabajando…",
    demo: [
      { id: "1", from: "user", text: "Publica la página de contacto." },
      { id: "2", from: "agent", text: "Hecho: hay 3 cambios pendientes de revisión." },
    ],
  },
  en: {
    title: "Agent",
    open: "Open the agent",
    close: "Close the agent",
    messages: "Conversation",
    composer: "Message the agent",
    send: "Send",
    working: "Agent is working…",
    demo: [
      { id: "1", from: "user", text: "Publish the contact page." },
      { id: "2", from: "agent", text: "Done: there are 3 pending changes to review." },
    ],
  },
};

function Demo({ state }: Pick<AgentPanelProps, "state">) {
  const { demo, ...copy } = useCopy(COPY);
  return (
    <div className="flex h-full min-h-96 items-end justify-end bg-page p-4">
      <AgentPanel state={state} messages={demo} copy={copy} />
    </div>
  );
}

const meta = {
  title: "03 Organisms/AgentPanel",
  component: Demo,
  tags: ["autodocs"],
  args: { state: "open" },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The embedded agent, visual only. Closed: a toggle button with `aria-expanded`. Open: a complementary panel with the conversation and a composer. Working: open, plus a status line and the send button disabled.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = { args: { state: "closed" } };
export const Open: Story = {};
export const Working: Story = { args: { state: "working" } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
