import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS, sessionFor } from "@/fixtures";
import { SessionExpired } from "./SessionExpired";

const meta = {
  title: "05 Pages/Auth/Session expired",
  component: SessionExpired,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Session expired: the remembered user enters the password to continue where they were, or signs in with another account. States: empty (no remembered user: sign in again), data, loading, error (wrong password), and no permission (the account no longer has access to this site). Mobile, tablet and desktop.",
      },
    },
  },
} satisfies Meta<typeof SessionExpired>;

export default meta;
type Story = StoryObj<typeof meta>;

const data = { user: sessionFor("manager").user };

export const Empty: Story = { args: { user: null } };
export const Data: Story = { args: data };
export const Loading: Story = { args: { ...data, defaultPassword: "flexweb-demo", status: "submitting" } };
export const WrongPassword: Story = { args: { ...data, defaultPassword: "flexweb-demo", status: "invalid" } };
export const NoPermission: Story = { args: { ...data, status: "forbidden" } };
export const FlexwebBrand: Story = { args: { ...data, brand: BRANDS.flexweb } };
export const Mobile: Story = { args: data, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: data, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: data, decorators: [inViewport("desktop")] };
