import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { useLocale } from "@/docs/locale";
import { BRANDS, type BrandId } from "@/fixtures";
import { BrandHeader } from "./BrandHeader";

function Demo({ brand }: { brand: BrandId }) {
  const locale = useLocale();
  const { name, initials, logoUrl, tagline } = BRANDS[brand];
  return <BrandHeader name={name} initials={initials} logoUrl={logoUrl} tagline={tagline[locale]} />;
}

const meta = {
  title: "02 Molecules/BrandHeader",
  component: Demo,
  tags: ["autodocs"],
  decorators: [WithBrand],
  parameters: {
    docs: {
      description: {
        component:
          "Whose screen this is: the logo, or the initials on an accent tile, next to the site name and an optional tagline. The logo is decorative because the name is always written. The tile follows the brand layer: a site brand sets `data-brand` and its AA-safe accent inks on <html> (src/styles/brand.css); stories do it with the `WithBrand` decorator.",
      },
    },
  },
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Flexweb: Story = { args: { brand: "flexweb" } };
export const Icyp: Story = { name: "ICYP", args: { brand: "icyp" }, parameters: { brand: BRANDS.icyp } };
