import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button, Input } from "@/components/atoms";
import { useCopy } from "@/docs/locale";
import { FormField } from "../FormField/FormField";
import { Dialog, type DialogProps } from "./Dialog";

function Demo({ side = "center" }: Pick<DialogProps, "side">) {
  const [open, setOpen] = useState(true);
  const text = useCopy({
    es: { open: "Invitar usuario", title: "Invitar usuario", description: "Le enviaremos un correo para crear su acceso.", email: "Correo", close: "Cerrar", cancel: "Cancelar", send: "Enviar invitación" },
    en: { open: "Invite user", title: "Invite user", description: "We will email them a link to create their access.", email: "Email", close: "Close", cancel: "Cancel", send: "Send invitation" },
  });
  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>{text.open}</Button>
      <Dialog
        open={open}
        side={side}
        onClose={() => setOpen(false)}
        title={text.title}
        description={text.description}
        closeLabel={text.close}
        footer={<><Button onClick={() => setOpen(false)}>{text.cancel}</Button><Button variant="primary" onClick={() => setOpen(false)}>{text.send}</Button></>}
      >
        <FormField label={text.email}>{(field) => <Input type="email" {...field} />}</FormField>
      </Dialog>
    </div>
  );
}

const meta = {
  title: "02 Molecules/Dialog",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: { component: "A modal dialog (`side=\"center\"`) or side sheet (`side=\"end\"`): title, optional description, body and footer with the primary action last. It traps focus, focuses the `data-autofocus` control or the first control of the body, closes with Escape or the close button, and returns focus to the trigger." },
      story: { inline: false, iframeHeight: 420 },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Modal: Story = {};
export const Sheet: Story = { args: { side: "end" } };
