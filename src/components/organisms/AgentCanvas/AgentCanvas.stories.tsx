import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "@/components/atoms";
import { useCopy } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { AgentCanvas, type AgentCanvasProps } from "./AgentCanvas";

function Demo({ withChanges, bare }: { withChanges?: boolean; bare?: boolean } & Partial<AgentCanvasProps>) {
  const t = useCopy({
    es: {
      copy: { title: "Vista previa", count: (n: number) => (n === 1 ? "1 cambio propuesto" : `${n} cambios propuestos`), list: "Cambios propuestos", removed: "quitado", added: "añadido", approve: "Aprobar", discard: "Descartar" },
      changes: [{ id: "1", label: "Monto · Señalética norte", before: "$4,000", after: "$4,800" }, { id: "2", label: "Etapa · Señalética norte", before: "Propuesta", after: "Negociación" }],
      view: "Aquí va la vista de la app: una tabla, un registro o una página del sitio.",
    },
    en: {
      copy: { title: "Preview", count: (n: number) => (n === 1 ? "1 proposed change" : `${n} proposed changes`), list: "Proposed changes", removed: "removed", added: "added", approve: "Approve", discard: "Discard" },
      changes: [{ id: "1", label: "Amount · North signage", before: "$4,000", after: "$4,800" }, { id: "2", label: "Stage · North signage", before: "Proposal", after: "Negotiation" }],
      view: "The app view goes here: a table, a record or a site page.",
    },
  });
  return (
    <div className="h-80">
      <AgentCanvas copy={t.copy} changes={withChanges ? t.changes : []} bare={bare}>
        <Text tone="muted" className="p-4">{t.view}</Text>
      </AgentCanvas>
    </div>
  );
}

const meta = {
  title: "03 Organisms/AgentCanvas",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: [
          "The canvas of the agent's **lead mode**: the app view (table, record, site page) inside a labelled region with a header. When the agent proposes changes they preview here as diffs and are approved or discarded in place.",
          "- Each change shows the removed value in `<del>` and the added one in `<ins>`; colour is never the only signal, since the elements and screen-reader text (*removed* / *added*) say it too.",
          "- With no changes there is no list, count or buttons: just the view. `bare` renders only the children, so the app view keeps its state when the canvas appears.",
          "- All copy comes through props (`copy`); `changes` is `{ id, label, before, after }[]`.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithChanges: Story = { args: { withChanges: true }, decorators: [inViewport("desktop")] };
export const NoChanges: Story = { decorators: [inViewport("desktop")] };
export const Tablet: Story = { args: { withChanges: true }, decorators: [inViewport("tablet")] };
export const Mobile: Story = { args: { withChanges: true }, decorators: [inViewport("mobile")] };
