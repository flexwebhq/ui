import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@/components/atoms";
import { useCopy, type Locale } from "@/docs/locale";
import { Banner, type BannerTone } from "./Banner";

const COPY: Record<Locale, Record<BannerTone, string> & Record<"action" | "dismiss" | "again", string>> = {
  es: {
    info: "Estás en el entorno de staging. Los cambios no llegan a producción.",
    ok: "Sitio publicado correctamente.",
    bad: "Sin conexión con el servidor. Los cambios no se guardan.",
    action: "Ir a producción",
    dismiss: "Cerrar aviso",
    again: "Mostrar de nuevo",
  },
  en: {
    info: "You are on staging. Changes do not reach production.",
    ok: "Site published successfully.",
    bad: "No connection to the server. Changes are not saved.",
    action: "Go to production",
    dismiss: "Dismiss",
    again: "Show again",
  },
};

function Demo({ tone = "info", withAction = false, dismissible = false }: { tone?: BannerTone; withAction?: boolean; dismissible?: boolean }) {
  const copy = useCopy(COPY);
  const [open, setOpen] = useState(true);
  if (!open) return <Button onClick={() => setOpen(true)}>{copy.again}</Button>;
  const dismiss = dismissible ? { onDismiss: () => setOpen(false), dismissLabel: copy.dismiss } : {};
  const action = withAction ? <Button size="sm">{copy.action}</Button> : undefined;
  return (
    <Banner tone={tone} action={action} {...dismiss}>
      {copy[tone]}
    </Banner>
  );
}

const meta = {
  title: "02 Molecules/Banner",
  component: Demo,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A full-width strip at the top of the workspace, for example \"You are on staging\". Tones: `info`, `ok` and `bad`, with the same icons as Alert; the text stays `ink` on `surface`. Errors use `role=\"alert\"`, the rest `role=\"status\"`. An optional `action` goes at the end. With `onDismiss`, a close button needs `dismissLabel`.",
      },
    },
  },
  argTypes: { tone: { control: "inline-radio", options: ["info", "ok", "bad"] } },
  args: { tone: "info", withAction: false, dismissible: false },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};
export const Success: Story = { args: { tone: "ok" } };
export const Failure: Story = { name: "Error", args: { tone: "bad" } };
export const WithAction: Story = { args: { withAction: true } };
export const Dismissible: Story = { args: { dismissible: true } };
