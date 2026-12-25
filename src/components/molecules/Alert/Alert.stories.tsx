import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/atoms";
import { useCopy, type Locale } from "@/docs/locale";
import { Alert, type AlertTone } from "./Alert";

const COPY: Record<Locale, Record<AlertTone, [string, string]> & Record<"dismiss" | "retry" | "again", string>> = {
  es: {
    info: ["Hay cambios sin publicar", "Revisalos antes de publicar el sitio."],
    ok: ["Página guardada", "Los cambios quedan en borrador."],
    bad: ["No se pudo guardar", "Revisá la conexión e intentá de nuevo."],
    dismiss: "Cerrar aviso",
    retry: "Reintentar",
    again: "Mostrar de nuevo",
  },
  en: {
    info: ["There are unpublished changes", "Review them before publishing the site."],
    ok: ["Page saved", "The changes stay as a draft."],
    bad: ["Could not save", "Check the connection and try again."],
    dismiss: "Dismiss",
    retry: "Retry",
    again: "Show again",
  },
};

function Demo({ tone = "info", appearance = "inline", dismissible = false }: { tone?: AlertTone; appearance?: "inline" | "toast"; dismissible?: boolean }) {
  const copy = useCopy(COPY);
  const [open, setOpen] = useState(true);
  const [title, detail] = copy[tone];
  if (!open) return <Button onClick={() => setOpen(true)}>{copy.again}</Button>;
  const dismiss = dismissible ? { onDismiss: () => setOpen(false), dismissLabel: copy.dismiss } : {};
  return (
    <Alert tone={tone} title={title} appearance={appearance} className={appearance === "inline" ? "w-96 max-w-full" : undefined} {...dismiss}>
      <p>{detail}</p>
      {tone === "bad" && (
        <Button size="sm" className="mt-2">
          {copy.retry}
        </Button>
      )}
    </Alert>
  );
}

const meta = {
  title: "02 Molecules/Alert",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A message about the page or an action, inline or as a toast. Tones: `info`, `ok` and `bad`, each with its own icon and edge color; the text stays `ink` on `surface` for contrast. Errors use `role=\"alert\"` (announced at once), the rest `role=\"status\"`. `toast` only adds width and a shadow: the host (the workspace shell) positions and stacks toasts. With `onDismiss`, a close button needs `dismissLabel`.",
      },
    },
  },
  argTypes: {
    tone: { control: "inline-radio", options: ["info", "ok", "bad"] },
    appearance: { control: "inline-radio", options: ["inline", "toast"] },
  },
  args: { tone: "info", appearance: "inline", dismissible: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Success: Story = { args: { tone: "ok" } };
export const Failure: Story = { name: "Error", args: { tone: "bad" } };
export const Toast: Story = { args: { tone: "ok", appearance: "toast", dismissible: true } };
