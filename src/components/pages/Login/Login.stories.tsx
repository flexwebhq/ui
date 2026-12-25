import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS } from "@/fixtures";
import { Login } from "./Login";

const meta = {
  title: "05 Pages/Auth/Login",
  component: Login,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Login: email or username and password, a passkey, and the hint to link Google from the account. States: empty, loading (signing in), data (filled), error (wrong credentials, the same message whatever was wrong, so it never reveals whether an account exists), rate limit, and no permission (the account has no access to this site). ICYP brand by default; the Brand control switches to the default Flexweb brand. Mobile, tablet and desktop (brand panel beside the card).",
      },
    },
  },
} satisfies Meta<typeof Login>;

export default meta;
type Story = StoryObj<typeof meta>;

const filled = { defaultIdentifier: "ana@example.com", defaultPassword: "flexweb-demo" };

export const Empty: Story = {};
export const Data: Story = { args: filled };
export const Loading: Story = { args: { ...filled, status: "submitting" } };
export const WrongPassword: Story = { args: { ...filled, status: "invalid" } };
export const RateLimited: Story = { args: { ...filled, status: "rate-limited", retryInMinutes: 15 } };
export const NoPermission: Story = { args: { ...filled, status: "forbidden" } };
export const FlexwebBrand: Story = { args: { brand: BRANDS.flexweb } };
export const Mobile: Story = { args: filled, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: filled, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: filled, decorators: [inViewport("desktop")] };
