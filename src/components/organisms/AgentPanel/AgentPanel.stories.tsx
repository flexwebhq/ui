import type { Meta, StoryObj } from "@storybook/react-vite";
import { Handshake, Wallet } from "lucide-react";
import { Badge } from "@/components/atoms";
import { useCopy, type Locale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { MetricCard } from "../MetricCard/MetricCard";
import { TableCard } from "../TableCard/TableCard";
import { AgentPanel, type AgentMessage, type AgentPanelCopy, type AgentPanelProps } from "./AgentPanel";

type Demo = {
  userName: string; context: string; suggestions: string[]; models: { id: string; label: string }[];
  user: string; answer: string; answer2: string; followUps: string[];
  metric: { title: string; value: string; context: string };
  table: { title: string; segments: string; search: string; sortBy: (h: string) => string; loading: string; deal: string; status: string; rows: { id: string; name: string; status: string }[] };
};

const COPY: Record<Locale, AgentPanelCopy & Demo> = {
  es: {
    title: "Copiloto", open: "Abrir el Copiloto", shortcut: "⌘L", close: "Cerrar el Copiloto", messages: "Conversación", composer: "Escribe al Copiloto", send: "Enviar",
    working: "El Copiloto está trabajando…", aclNote: "Uso los mismos datos que ves", newChat: "Nuevo chat", history: "Historial", modeSwitch: "Cambiar de modo",
    greeting: (name) => `Hola, ${name}`, capabilities: "Puedo buscar, resumir y preparar cambios con tus permisos.", agentLabel: "COPILOTO",
    jumpToLatest: "Ir al último", attach: "Adjuntar", dictate: "Dictar", model: "Modelo", contextLabel: "Contexto actual", hint: "⌘L para alternar · Enter para enviar",
    userName: "Ana", context: "Pedidos · TRK-204", suggestions: ["Resume los tratos de la semana", "Prepara una cotización", "¿Qué está pendiente de revisar?"],
    models: [{ id: "fast", label: "Rápido" }, { id: "deep", label: "Profundo" }],
    user: "¿Cómo van las ventas y qué tratos siguen abiertos?", answer: "Las ventas de la semana suben. Estas son las cifras:", answer2: "Y estos son los tratos abiertos:",
    followUps: ["Muestra solo los de Grupo Alba", "Prepara un resumen"],
    metric: { title: "Ventas", value: "$182,400", context: "+12% vs semana pasada" },
    table: { title: "Tratos abiertos", segments: "Filtrar tratos", search: "Buscar tratos", sortBy: (h) => `Ordenar por ${h}`, loading: "Cargando", deal: "Trato", status: "Estado",
      rows: [{ id: "TRK-204", name: "Señalética sucursal norte", status: "Abierto" }, { id: "TRK-191", name: "Stand para expo", status: "Abierto" }] },
  },
  en: {
    title: "Copilot", open: "Open Copilot", shortcut: "⌘L", close: "Close Copilot", messages: "Conversation", composer: "Message Copilot", send: "Send",
    working: "Copilot is working…", aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode",
    greeting: (name) => `Hi, ${name}`, capabilities: "I can search, summarize and draft changes within your permissions.", agentLabel: "COPILOT",
    jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Current context", hint: "⌘L to toggle · Enter to send",
    userName: "Ana", context: "Orders · TRK-204", suggestions: ["Summarize this week's deals", "Draft a quote", "What is waiting for review?"],
    models: [{ id: "fast", label: "Fast" }, { id: "deep", label: "Deep" }],
    user: "How are sales going and which deals are still open?", answer: "This week's sales are up. Here are the numbers:", answer2: "And these are the open deals:",
    followUps: ["Show only Grupo Alba", "Draft a summary"],
    metric: { title: "Sales", value: "$182,400", context: "+12% vs last week" },
    table: { title: "Open deals", segments: "Filter deals", search: "Search deals", sortBy: (h) => `Sort by ${h}`, loading: "Loading", deal: "Deal", status: "Status",
      rows: [{ id: "TRK-204", name: "North branch signage", status: "Open" }, { id: "TRK-191", name: "Expo stand", status: "Open" }] },
  },
};

type StoryProps = Pick<AgentPanelProps, "state" | "defaultScrolledUp"> & { empty?: boolean; withModels?: boolean };

function Story({ state, empty, withModels, defaultScrolledUp }: StoryProps) {
  const { userName, context, suggestions, models, user, answer, answer2, followUps, metric, table, ...copy } = useCopy(COPY);
  const rows = table.rows;
  const messages: AgentMessage[] = empty ? [] : [
    { id: "1", from: "user", text: user },
    { id: "2", from: "agent", text: answer, block: <MetricCard icon={Wallet} title={metric.title} value={metric.value} unit="MXN" context={metric.context} contextTone="ok" headingLevel={4} /> },
    {
      id: "3", from: "agent", text: answer2, followUps,
      block: (
        <TableCard
          title={table.title} icon={Handshake} headingLevel={4} rowKey={(r) => r.id} rows={rows} selectedRowId="TRK-204"
          copy={{ segments: table.segments, search: table.search, sortBy: table.sortBy, loading: table.loading }}
          columns={[
            { id: "deal", header: table.deal, cell: (r) => <span className="grid"><span className="font-medium">{r.name}</span><span className="text-xs text-ink-2">{r.id}</span></span> },
            { id: "status", header: table.status, cell: (r) => <Badge tone="accent" dot>{r.status}</Badge> },
          ]}
        />
      ),
    },
  ];
  return (
    <div className="flex h-full min-h-[40rem] items-stretch justify-end bg-page p-4">
      <AgentPanel
        state={state} messages={messages} copy={copy} userName={userName} context={context} composerContext={context.split(" · ")[0]}
        suggestions={suggestions} models={withModels ? models : undefined} modelId="fast" defaultScrolledUp={defaultScrolledUp}
        className={state === "closed" ? "self-end" : undefined}
      />
    </div>
  );
}

const meta = {
  title: "03 Organisms/AgentPanel",
  component: Story,
  tags: ["autodocs"],
  args: { state: "open" },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "The embedded agent, visual only. It only shows what the user's ACL allows; the header says so.",
          "- **Closed**: a floating pill with the name and `⌘L`, `aria-expanded=false`.",
          "- **Header**: name and current context, ACL note, new chat, history, mode switch, close.",
          "- **Empty**: icon, greeting with the user's name, one line about what it can do, suggestions.",
          "- **Messages**: user = grey bubble on the right; agent = no bubble, small uppercase label, optional rich block (`MetricCard`, `TableCard`) and follow-ups. A jump-to-latest button appears when scrolled up.",
          "- **Composer**: context chip, attach, dictation, optional model picker, send (disabled while working) and a hint line. Working adds a `role=status` line.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Story>;

export default meta;
type Story_ = StoryObj<typeof meta>;

export const Closed: Story_ = { args: { state: "closed" } };
export const Empty: Story_ = { args: { empty: true } };
export const Conversation: Story_ = {};
export const Working: Story_ = { args: { state: "working" } };
export const JumpToLatest: Story_ = { args: { defaultScrolledUp: true } };
export const WithModelPicker: Story_ = { args: { withModels: true } };
export const Mobile: Story_ = { decorators: [inViewport("mobile")] };
export const Tablet: Story_ = { decorators: [inViewport("tablet")] };
export const Desktop: Story_ = { decorators: [inViewport("desktop")] };
