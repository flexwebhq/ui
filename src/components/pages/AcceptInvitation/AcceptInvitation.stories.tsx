import type { Meta, StoryObj } from "@storybook/react-vite";
import { WithBrand } from "@/docs/brand";
import { inViewport } from "@/docs/viewports";
import { BRANDS, invitationFor } from "@/fixtures";
import { AcceptInvitation } from "./AcceptInvitation";

const meta = {
  title: "05 Pages/Auth/Accept invitation",
  component: AcceptInvitation,
  tags: ["autodocs"],
  decorators: [WithBrand],
  args: { brand: BRANDS.icyp },
  argTypes: { brand: { options: Object.keys(BRANDS), mapping: BRANDS, control: "inline-radio" } },
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "F1 Accept invitation: the first sign-in of a person invited to a site. It says who invited them, to which site and with which role, shows the email they will sign in with, and asks for a new password twice (at least 12 characters). States: loading (checking the invitation), empty, data (filled), error (the account could not be created, or the passwords do not match after submitting), and no permission (an invalid, used or expired invitation). Mobile, tablet and desktop.",
      },
    },
  },
} satisfies Meta<typeof AcceptInvitation>;

export default meta;
type Story = StoryObj<typeof meta>;

const data = { invitation: invitationFor("salesperson") };
const filled = { ...data, defaultPassword: "una-clave-larga" };

export const Loading: Story = { args: { status: "loading" } };
export const Empty: Story = { args: data };
export const Data: Story = { args: filled };
export const Submitting: Story = { args: { ...filled, status: "submitting" } };
export const Failure: Story = { name: "Error", args: { ...filled, status: "error" } };
export const NoPermission: Story = { name: "No permission (invalid or expired)", args: { status: "expired" } };
export const FlexwebBrand: Story = { args: { ...data, brand: BRANDS.flexweb } };
export const Mobile: Story = { args: data, decorators: [inViewport("mobile")] };
export const Tablet: Story = { args: data, decorators: [inViewport("tablet")] };
export const Desktop: Story = { args: data, decorators: [inViewport("desktop")] };
