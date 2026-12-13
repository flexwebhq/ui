import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/atoms";
import { useCopy } from "@/docs/locale";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";

function Demo({ tone = "destructive" }: Pick<ConfirmDialogProps, "tone">) {
  const [open, setOpen] = useState(true);
  const text = useCopy({
    es: { open: "Conceder", title: "¿Conceder «Eliminar clientes»?", description: "Es un permiso de riesgo alto: quien tenga este rol podrá borrar clientes de forma permanente.", confirm: "Conceder", cancel: "Cancelar" },
    en: { open: "Grant", title: "Grant “Delete clients”?", description: "This is a high-risk permission: anyone with this role will be able to delete clients permanently.", confirm: "Grant", cancel: "Cancel" },
  });
  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>{text.open}</Button>
      <ConfirmDialog open={open} tone={tone} title={text.title} description={text.description} confirmLabel={text.confirm} cancelLabel={text.cancel} onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />
    </div>
  );
}

const meta = {
  title: "02 Molecules/ConfirmDialog",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: { component: "Asks before an action with consequences (`role=\"alertdialog\"`): granting a `risk: high` permission, deleting, starting \"View as\". Cancel is focused first; `tone=\"destructive\"` for irreversible actions." },
      story: { inline: false, iframeHeight: 320 },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Destructive: Story = {};
export const Default: Story = { args: { tone: "default" } };
