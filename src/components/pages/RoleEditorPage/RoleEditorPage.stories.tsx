import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, asRole, errorParameters, loadingParameters, resetAccess } from "../access/storyParameters";
import { RoleEditorPage } from "./RoleEditorPage";

const meta = {
  title: "05 Pages/Users and access/Permission editor",
  component: RoleEditorPage,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { roleId: "salesperson", onBack: fn() },
  argTypes: { roleId: { control: "select", options: ["site-admin", "editor", "salesperson", "manager", "no-exports", "external-client"] } },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 **Permission editor** of one role: the PermissionMatrix (scope per row, deny state, sensitive field groups, confirmation for `risk: high`), the role's errors (a `require_rule` row without scope, core permissions in an external role) and a warning for broad roles.",
          "- **Preview**: the effective permissions of a person holding the role, with their other roles, recomputed on every change, and an explain sentence. What you see here is what is applied.",
          "- The *Edit and explain* story's `play` grants Clients · Export to Salesperson and checks that the explanation changes from \"no role grants it\" to \"Salesperson allows it with scope Own\". The same `play` runs in CI (Vitest, portable stories).",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof RoleEditorPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Data: Story = { decorators: [inViewport("desktop")] };
export const EditAndExplain: Story = {
  decorators: [inViewport("desktop")],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const explanation = await canvas.findByTestId("explain");
    await expect(explanation).toHaveTextContent(/^(No: ningún rol lo concede|No: no role grants it)/);
    await userEvent.click(canvas.getByRole("button", { name: /^(Clientes · Exportar: Sin permiso|Clients · Export: No permission)/ }));
    const confirm = within(await within(canvasElement.ownerDocument.body).findByRole("alertdialog"));
    await userEvent.click(confirm.getByRole("button", { name: /^(Conceder|Grant)$/ }));
    await expect(explanation).toHaveTextContent(/^(Sí: lo permite Vendedor con alcance Propios|Yes: Salesperson allows it with scope Own)/);
  },
};
export const DenyAndBroad: Story = { name: "Deny and broad role", args: { roleId: "site-admin" }, decorators: [inViewport("desktop")] };
export const ExternalRole: Story = { args: { roleId: "external-client" }, decorators: [inViewport("desktop")] };
export const Tablet: Story = { args: { roleId: "manager" }, decorators: [inViewport("tablet")] };
export const Mobile: Story = { args: { roleId: "manager" }, decorators: [inViewport("mobile")] };
export const Loading: Story = { decorators: [inViewport("desktop")], parameters: loadingParameters };
export const Failure: Story = { name: "Error", decorators: [inViewport("desktop")], parameters: errorParameters };
export const NoPermission: Story = { name: "No permission (salesperson)", decorators: [inViewport("desktop")], parameters: asRole("salesperson") };
