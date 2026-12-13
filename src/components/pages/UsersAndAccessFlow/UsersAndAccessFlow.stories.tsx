import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { inViewport } from "@/docs/viewports";
import { accessParameters, resetAccess } from "../access/storyParameters";
import { UsersAndAccessFlow } from "./UsersAndAccessFlow";

const START = Date.parse("2026-12-13T10:00:00Z");

const meta = {
  title: "05 Pages/Users and access/Flow",
  component: UsersAndAccessFlow,
  tags: ["autodocs"],
  beforeEach: resetAccess,
  args: { now: () => START },
  parameters: {
    ...accessParameters,
    docs: {
      description: {
        component: [
          "F3 end to end over MSW: **Users → User detail → View as**, the same pages as alone with in-page navigation.",
          "- The `play` invites nora@example.com as Salesperson, opens Fernando López (no roles), assigns **Salesperson** and saves, starts **View as** with a reason, and checks the read-only banner and that Fernando sees **only his own clients**. The same `play` runs in CI (Vitest, portable stories).",
          "- The manager sees the clients of the team instead: open Diego Herrera and view as him by hand.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<typeof UsersAndAccessFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InviteAssignViewAs: Story = {
  name: "Invite, assign Salesperson, view as",
  decorators: [inViewport("desktop")],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    // Invite a user as Salesperson.
    await userEvent.click(await canvas.findByRole("button", { name: /^(Invitar usuario|Invite user)$/ }));
    const invite = within(await page.findByRole("dialog", { name: /^(Invitar usuario|Invite user)$/ }));
    await userEvent.type(invite.getByRole("textbox", { name: /^(Correo|Email)/ }), "nora@example.com");
    await userEvent.click(invite.getByRole("checkbox", { name: /^(Vendedor|Salesperson)/ }));
    await userEvent.click(invite.getByRole("button", { name: /^(Enviar invitación|Send invitation)$/ }));
    await expect(await canvas.findByText(/(Invitación enviada a|Invitation sent to) nora@example.com/)).toBeInTheDocument();
    await expect(canvas.getByRole("list", { name: /^(Invitaciones pendientes|Pending invitations)$/ })).toHaveTextContent("nora@example.com");
    // Assign Salesperson to Fernando and save.
    await userEvent.click(canvas.getByRole("button", { name: /^(Abrir|Open) Fernando López$/ }));
    await expect(await canvas.findByRole("heading", { level: 1, name: "Fernando López" })).toBeInTheDocument();
    const roles = within(await canvas.findByRole("group", { name: "Roles" }));
    await userEvent.click(roles.getByRole("checkbox", { name: /^(Vendedor|Salesperson)/ }));
    await userEvent.click(canvas.getByRole("button", { name: /^(Guardar cambios|Save changes)$/ }));
    await expect(await canvas.findByText(/^(Cambios guardados|Changes saved)\.$/)).toBeInTheDocument();
    // View as Fernando: reason, banner, own clients only.
    await userEvent.click(canvas.getByRole("button", { name: /^(Ver como|View as)$/ }));
    const reason = within(await page.findByRole("dialog", { name: /^(Ver como|View as) Fernando López$/ }));
    await userEvent.type(reason.getByRole("textbox", { name: /^(Motivo|Reason)/ }), "Ticket 57: revisar acceso");
    await userEvent.click(reason.getByRole("button", { name: /^(Empezar a ver como|Start viewing as)$/ }));
    await expect(await canvas.findByText(/(Viendo como|Viewing as) Fernando López \((vendedor|salesperson)\)/)).toBeInTheDocument();
    const clients = await canvas.findByRole("table", { name: /Fernando López/ });
    await waitFor(() => expect(within(clients).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Hotel Sierra Alta", "Taller Mecánico Ruiz"]));
  },
};

export const Mobile: Story = { decorators: [inViewport("mobile")] };
