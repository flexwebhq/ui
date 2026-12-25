import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { RolesPage } from "./RolesPage";

const meta = {
  title: "05 Pages/Users and access/Roles",
  component: RolesPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { onOpenRole: fn() },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **Roles**: the flat roles of the site with how many people hold each one, internal or external, and built-in. Create a role from scratch or by **copying** another (`POST /api/v1/roles` with `copyFrom`), then open its permission editor.",
          "- Roles add up: a person may hold several. Built-in roles cannot be deleted.",
          "- States: data, loading, error and no permission; three viewports. A site always has its built-in roles, so the list is never empty.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof RolesPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const Tablet: Story = { decorators: [inViewport("tablet")] };
export const Mobile: Story = { decorators: [inViewport("mobile")] };
export const Create: Story = { args: { defaultCreate: {} }, decorators: [inViewport("desktop")] };
export const CopyRole: Story = { name: "Copy a role", args: { defaultCreate: { copyFrom: "salesperson" } }, decorators: [inViewport("desktop")] };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (editor)", decorators: [inViewport("desktop")], parameters: asRole("editor") };
