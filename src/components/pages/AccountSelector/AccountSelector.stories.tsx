import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS, DEMO_PHONE_HINT, phoneAccounts } from "@/fixtures";
import { AccountSelector } from "./AccountSelector";

const meta = {
  title: "05 Pages/Auth/Account selector",
  component: AccountSelector,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Account selector: after a phone number is verified and several accounts share it (a phone is never unique), the person picks the account. Each option shows the name, a masked email and the role. States: loading, data, empty (no account with that number), error (the list did not load), no permission (the verification expired), and selecting. Mobile, tablet and desktop.",
      },
    },
  },
} satisfies Meta<typeof AccountSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

const data = { accounts: phoneAccounts(), phoneHint: DEMO_PHONE_HINT };

export const Data: Story = { args: data };
export const Loading: Story = { args: { ...data, status: "loading" } };
export const Empty: Story = { args: { ...data, accounts: [] } };
export const Failure: Story = { name: "Error", args: { ...data, status: "error" } };
export const NoPermission: Story = { name: "No permission (expired)", args: { ...data, status: "expired" } };
export const Selecting: Story = { args: { ...data, status: "selecting" } };
export const FlexwebBrand: Story = { args: { ...data, brand: BRANDS.flexweb } };
export const Mobile: Story = { args: data, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: data, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: data, decorators: [inViewport("desktop")] };
