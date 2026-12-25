import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS } from "@/fixtures";
import { RecoverPassword } from "./RecoverPassword";

const meta = {
  title: "05 Pages/Auth/Recover password",
  component: RecoverPassword,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Recover password: the person enters an email or username and gets the same confirmation whether or not an account exists (an email is sent instead), so the screen never reveals who has an account. States: empty, loading (sending), data (the confirmation), error (rate limit), and no permission (a reset link that expired or was used). Mobile, tablet and desktop.",
      },
    },
  },
} satisfies Meta<typeof RecoverPassword>;

export default meta;
type Story = StoryObj<typeof meta>;

const filled = { defaultIdentifier: "ana@example.com" };

export const Empty: Story = {};
export const Filled: Story = { args: filled };
export const Loading: Story = { args: { ...filled, status: "submitting" } };
export const Data: Story = { name: "Data (sent)", args: { ...filled, status: "sent" } };
export const RateLimited: Story = { args: { ...filled, status: "rate-limited" } };
export const NoPermission: Story = { name: "No permission (link expired)", args: { status: "expired" } };
export const FlexwebBrand: Story = { args: { brand: BRANDS.flexweb } };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Desktop: Story = { decorators: [inViewport("desktop")] };
