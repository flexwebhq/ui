import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../atoms/Button/Button";
import { Heading } from "../../atoms/Heading/Heading";
import { TextLink } from "../../atoms/TextLink/TextLink";
import { BrandHeader } from "../../molecules/BrandHeader/BrandHeader";
import { WithBrand } from "@/docs/brand";
import { useCopy, useLocale } from "@/docs/locale";
import { inViewport } from "@/docs/viewports";
import { BRANDS, type BrandId } from "@/fixtures";
import { AuthLayout } from "./AuthLayout";

function Demo({ brand = "icyp" }: { brand?: BrandId }) {
  const locale = useLocale();
  const site = BRANDS[brand];
  const copy = useCopy({
    es: { title: "Entrar", description: "Usá la cuenta de tu trabajo.", body: "Acá va el formulario de la pantalla.", cta: "Continuar", help: "Ayuda", panel: `Sobre ${site.name}`, welcome: `Bienvenido a ${site.name}` },
    en: { title: "Sign in", description: "Use your work account.", body: "The screen's form goes here.", cta: "Continue", help: "Help", panel: `About ${site.name}`, welcome: `Welcome to ${site.name}` },
  });
  return (
    <AuthLayout
      brand={<BrandHeader name={site.name} initials={site.initials} logoUrl={site.logoUrl} />}
      title={copy.title}
      description={copy.description}
      panelLabel={copy.panel}
      panel={
        <>
          <Heading level={2} size="3xl" className="text-on-accent">
            {copy.welcome}
          </Heading>
          <p className="text-lg">{site.tagline[locale]}</p>
        </>
      }
      footer={<TextLink href="#">{copy.help}</TextLink>}
    >
      <p className="rounded-md bg-inset p-4 text-sm text-ink-2">{copy.body}</p>
      <Button variant="primary" size="lg">
        {copy.cta}
      </Button>
    </AuthLayout>
  );
}

const meta = {
  title: "04 Templates/AuthLayout",
  component: Demo,
  tags: ["autodocs"],
  decorators: [WithBrand],
  parameters: {
    layout: "fullscreen",
    brand: BRANDS.icyp,
    docs: {
      description: {
        component:
          "The frame of every sign-in screen (F1): one centered card with the brand on top and the screen title as the only h1, a footer for help links, and a brand panel beside the card on desktop. It adapts to its container width: full-bleed on mobile, a floating card from tablet up, card and panel side by side on desktop. Accent colors come from the active brand (`data-brand` on <html>), never from props.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
export const FlexwebBrand: Story = { args: { brand: "flexweb" }, parameters: { brand: BRANDS.flexweb }, decorators: [inViewport("desktop")] };
